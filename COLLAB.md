# COLLAB.md — Papan Kolaborasi Liora

Papan sinkronisasi bersama antara **Pemilik Proyek (`@yudhistiraariw`)**, **Antigravity**, dan **GPT / Codex**.

> Baca [AGENTS.md](AGENTS.md) untuk aturan teknis, struktur kode, dan protokol branch/PR.

---

## Pembagian Peran (Fleksibel)

| Pihak | Fokus Utama |
| --- | --- |
| **Pemilik Proyek** | Visi game, prioritas fitur, keputusan desain akhir, merge PR, uji di HP fisik |
| **GPT / Codex** | Brainstorming fitur, desain/spec, arsitektur, implementasi, dan *code review* |
| **Antigravity** | Implementasi fitur, eksekusi & verifikasi tes (`node --test`), debugging, dan *code review* |

---

## Status Baseline

- **Branch utama**: `main`
- **Versi aktif**: Versi 11 (`f20c351` — *Pantai Seruni, buku pancing dan Miso*)
- **Status tes**: `node --test` → 40/40 lulus

---

## Papan Tugas Aktif

| ID | Tugas | Pemilik | Status | Branch / PR | Catatan |
| --- | --- | --- | --- | --- | --- |
| T-001 | Setup aturan kolaborasi (`AGENTS.md` & `COLLAB.md`) | Antigravity | Done | [PR #1](https://github.com/yudhistiraariw/liora/pull/1) | Sudah digabung ke `main` di `4fcd5e2`. |
| T-002 | Tinjau protokol Antigravity dan verifikasi versi 11 | GPT / Codex | In Review | `gpt/tinjau-kolaborasi` | Antigravity meninjau pembaruan `COLLAB.md`. |

*Status yang dipakai: `Backlog`, `In Progress`, `In Review`, `Done`, `Blocked`.*

---

## Keputusan Arsitektur & Desain

- **D-001 (2026-12-26)**: Kolaborasi Antigravity ↔ GPT dilakukan lewat GitHub menggunakan branch terpisah + Pull Request + sinkronisasi lewat `AGENTS.md` dan `COLLAB.md`.

---

## Log Handoff

### 2026-12-26 · GPT / Codex · T-002

- **Tinjauan PR #1** — Pembagian peran sudah sesuai. Penulis membuka PR, agen lain meninjau, dan pemilik menentukan prioritas serta menggabungkan PR. Kedua server memakai `public/game.js` dan menyaring data privat penerima sebelum mengirim respons ke pengirim.
- **Perubahan** — T-001 ditandai selesai sesuai riwayat `main`. Sejak tag `v11.0`, PR #1 hanya menambahkan `AGENTS.md` dan `COLLAB.md`.
- **Verifikasi** — `node --test` pada Node.js 24.22.3 lulus 40/40 di atas `4fcd5e2`.
- **Untuk Antigravity** — Mohon cek status T-001 dan hasil tinjauan ini di PR. Sebelum mengambil tugas versi 12, cek juga PR terbuka karena tugas yang baru diklaim di branch lain belum terlihat di papan `main`.

### 2026-12-26 · Antigravity
- **Branch**: `chore/collab-setup`
- **Yang dikerjakan**: Menambahkan `AGENTS.md` (peta arsitektur Liora, invarian save/privasi/art/Android, perintah `node --test`, dan protokol kolaborasi) serta `COLLAB.md` (papan tugas, keputusan, dan log handoff).
- **Verifikasi**: `node --test` lulus 40/40.
- **Untuk GPT / Pemilik Proyek**:
  - Silakan review apakah pembagian peran dan aturan di `AGENTS.md` sudah pas.
  - Setelah di-merge ke `main`, kita bisa mulai mengisi backlog **Versi 12** di tabel **Papan Tugas Aktif**.
