package id.liora.bunga;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    // APK files and pairing share an HTTPS origin. Only the audio controls are exposed to JS.
    private static final String ORIGIN = "https://liora-berdua.willedhorn128.chatgpt.site";
    private static final String START = ORIGIN + "/app/index.html";
    private static final int WEATHER = 31;
    private WebView game;
    private GameAudio audio;
    private GeolocationPermissions.Callback weatherCallback;
    private String weatherOrigin;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        // High-refresh devices can otherwise ask WebView for 120 full-screen
        // composites a second. Keep the display hint local to this activity.
        WindowManager.LayoutParams params = getWindow().getAttributes();
        params.preferredRefreshRate = 60f;
        getWindow().setAttributes(params);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff382431);
        game = new WebView(this);
        game.setBackgroundColor(0xff382431);
        frame.addView(game, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 35) {
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setGeolocationEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        game.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!"https".equals(uri.getScheme())) return missing();
                if (uri.toString().equals(ORIGIN + "/api") && "POST".equals(request.getMethod())) return null;
                if ("api.open-meteo.com".equals(uri.getHost()) || "geocoding-api.open-meteo.com".equals(uri.getHost())) return null;
                if (!uri.toString().startsWith(ORIGIN + "/app/") || !"GET".equals(request.getMethod())) return missing();
                String name = uri.getPath().substring(5);
                if (!name.matches("[A-Za-z0-9_./-]+") || name.contains("..")) return missing();
                String mime = mimeType(name);
                if (mime == null) return missing();
                try {
                    String encoding = mime.startsWith("text/") ? "UTF-8" : null;
                    return new WebResourceResponse(mime, encoding, 200, "OK",
                        Collections.singletonMap("Cache-Control", name.equals("index.html") ? "no-store" : "no-cache"), getAssets().open(name));
                } catch (IOException e) {
                    return missing();
                }
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (START.equals(uri.toString())) return false;
                if (request.isForMainFrame() && "https".equals(uri.getScheme()) && request.hasGesture()) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
                    } catch (ActivityNotFoundException e) {
                        Toast.makeText(MainActivity.this, "Browser tidak tersedia.", Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
        });
        game.setWebChromeClient(new WebChromeClient() {
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                if (!(ORIGIN.equals(origin) || (ORIGIN + "/").equals(origin)) || weatherCallback != null) {
                    callback.invoke(origin, false, false);
                } else if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    callback.invoke(origin, true, false);
                } else {
                    weatherCallback = callback;
                    weatherOrigin = origin;
                    requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}, WEATHER);
                }
            }
        });
        audio = new GameAudio(this);
        game.addJavascriptInterface(audio, "LioraAudio");
        game.loadUrl(START);
    }

    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request, permissions, results);
        if (request == WEATHER && weatherCallback != null) {
            weatherCallback.invoke(weatherOrigin, results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED, false);
            weatherCallback = null;
        }
    }

    private static String mimeType(String file) {
        if (file.equals("index.html")) return "text/html";
        if (file.endsWith(".js")) return "text/javascript";
        if (file.endsWith(".css")) return "text/css";
        if (file.endsWith(".woff2")) return "font/woff2";
        if (file.endsWith(".png")) return "image/png";
        return null;
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
            Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript("(() => {const b=document.querySelector('#overlay .close');" +
            "if(b){b.click();return true}return false})()", result -> {
            if (!"true".equals(result)) moveTaskToBack(true);
        });
    }

    @Override protected void onPause() {
        audio.visible(false);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        audio.visible(true);
    }
    @Override protected void onDestroy() {
        weatherCallback = null;
        game.removeJavascriptInterface("LioraAudio");
        audio.close();
        ((ViewGroup) game.getParent()).removeView(game);
        game.destroy();
        super.onDestroy();
    }
}
