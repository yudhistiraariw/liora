package id.liora.bunga;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.SoundPool;
import android.os.Handler;
import android.os.HandlerThread;
import android.webkit.JavascriptInterface;
import java.io.IOException;
import java.util.regex.Pattern;

// One native music loop, one optional rain loop, and short pooled effects.
// All decoding, player state, transitions and focus changes stay off the UI thread.
public final class GameAudio {
    private static final Pattern SCORE = Pattern.compile(
        "(town|room|desk|cottage|bakery|boathouse|shop|hall|plaza|coast|ride)_(dawn|day|dusk|night|rain|rainnight|cloud)");
    private final HandlerThread thread = new HandlerThread("Liora playback");
    private final Handler queue;
    private final AssetManager assets;
    private final AudioManager manager;
    private final AudioFocusRequest focus;
    private final AudioAttributes attributes = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    private final Loop music = new Loop();
    private final Loop rain = new Loop();
    private SoundPool sounds;
    private int bell;
    private boolean visible, focused, active;
    private float effectVolume;
    private volatile boolean closed;

    public GameAudio(Context context) {
        assets = context.getAssets();
        manager = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
        thread.start();
        queue = new Handler(thread.getLooper());
        focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(attributes)
            .setOnAudioFocusChangeListener(change -> {
                if (closed) return;
                focused = change == AudioManager.AUDIOFOCUS_GAIN;
                playback();
            }, queue).build();
        queue.post(() -> {
            sounds = new SoundPool.Builder().setMaxStreams(6).setAudioAttributes(attributes).build();
            try (AssetFileDescriptor fd = assets.openFd("sound/chime.ogg")) {
                bell = sounds.load(fd, 1);
            } catch (IOException ignored) { bell = 0; }
        });
    }

    @JavascriptInterface public void mix(String track, int level, int rainLevel, int effects, boolean indoors) {
        if (closed || track == null || !SCORE.matcher(track).matches()) return;
        queue.post(() -> {
            if (closed) return;
            effectVolume = percent(effects) * .17f;
            music.select(track, percent(level) * .72f);
            rain.select(indoors ? "drizzle" : "shower", percent(rainLevel) * .49f);
            active = level > 0 || rainLevel > 0 || effects > 0;
            updateFocus();
        });
    }

    @JavascriptInterface public void chime(int frequency, int delay) {
        if (closed || frequency < 200 || frequency > 2000 || delay < 0 || delay > 500) return;
        queue.postDelayed(() -> {
            if (!closed && visible && focused && active && bell != 0 && effectVolume > 0)
                sounds.play(bell, effectVolume, effectVolume, 1, 0, Math.max(.5f, Math.min(2f, frequency / 660f)));
        }, delay);
    }

    private static float percent(int level) {
        return Math.max(0, Math.min(100, level)) * .01f;
    }
    void visible(boolean value) {
        queue.post(() -> {
            if (closed) return;
            visible = value;
            updateFocus();
        });
    }
    private void updateFocus() {
        if (!active || !visible) {
            if (focused) manager.abandonAudioFocusRequest(focus);
            focused = false;
        } else if (!focused) {
            focused = manager.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        }
        playback();
    }
    private void playback() {
        boolean play = visible && active && focused;
        if (!play && sounds != null) sounds.autoPause();
        music.play(play);
        rain.play(play);
    }
    void close() {
        closed = true;
        queue.post(() -> {
            manager.abandonAudioFocusRequest(focus);
            music.release();
            rain.release();
            if (sounds != null) sounds.release();
            thread.quitSafely();
        });
    }

    private final class Loop {
        private MediaPlayer player;
        private String name;
        private boolean ready, playing;
        private float level;
        void select(String next, float volume) {
            level = volume;
            if (level <= 0) {
                release();
                return;
            }
            if (next.equals(name)) {
                if (ready) player.setVolume(level, level);
                return;
            }
            release();
            name = next;
            MediaPlayer p = new MediaPlayer();
            player = p;
            try (AssetFileDescriptor fd = assets.openFd("sound/" + name + ".ogg")) {
                p.setAudioAttributes(attributes);
                p.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
                p.setOnErrorListener((failed, what, extra) -> {
                    if (failed == player) release();
                    return true;
                });
                p.setOnPreparedListener(prepared -> {
                    if (closed || prepared != player) return;
                    ready = true;
                    prepared.setLooping(true);
                    prepared.setVolume(level, level);
                    play(visible && active && focused);
                });
                p.prepareAsync();
            } catch (IOException | RuntimeException e) {
                release();
            }
        }
        void play(boolean start) {
            if (!ready || playing == start) return;
            if (start) player.start();
            else player.pause();
            playing = start;
        }
        void release() {
            if (player != null) player.release();
            player = null;
            name = null;
            ready = false;
            playing = false;
        }
    }
}
