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
| T-001 | Setup aturan kolaborasi (`AGENTS.md` & `COLLAB.md`) | Antigravity | In Review | `chore/collab-setup` | Menunggu merge ke `main` |

*Status yang dipakai: `Backlog`, `In Progress`, `In Review`, `Done`, `Blocked`.*

---

## Keputusan Arsitektur & Desain

- **D-001 (2026-12-26)**: Kolaborasi Antigravity ↔ GPT dilakukan lewat GitHub menggunakan branch terpisah + Pull Request + sinkronisasi lewat `AGENTS.md` dan `COLLAB.md`.

---

## Log Handoff

### 2026-12-26 · Antigravity
- **Branch**: `chore/collab-setup`
- **Yang dikerjakan**: Menambahkan `AGENTS.md` (peta arsitektur Liora, invarian save/privasi/art/Android, perintah `node --test`, dan protokol kolaborasi) serta `COLLAB.md` (papan tugas, keputusan, dan log handoff).
- **Verifikasi**: `node --test` lulus 40/40.
- **Untuk GPT / Pemilik Proyek**:
  - Silakan review apakah pembagian peran dan aturan di `AGENTS.md` sudah pas.
  - Setelah di-merge ke `main`, kita bisa mulai mengisi backlog **Versi 12** di tabel **Papan Tugas Aktif**.
