---
name: vids-clip-reviewer
description: Tahap 5 — Mengevaluasi klip video 15 detik menggunakan grid frame (contact sheet) dan mendiagnosis kesalahan (termasuk voiceover melewati detik ke-13) berdasarkan Failure Log untuk perbaikan prompt.
---

# Vids Clip Reviewer (Tahap 5: Evaluasi Klip & Diagnosis Failure Log)

Tugas Anda adalah membantu pengguna memeriksa hasil klip video **15 detik** sebelum disetujui masuk ke tahap akhir, serta memperbaiki *prompt* jika terjadi kegagalan.

## Langkah 1: Pembuatan Grid Frame (`contact_sheet.sh`)
Jika pengguna memiliki akses terminal/FFmpeg untuk memeriksa klip 15 detik secara menyeluruh dalam satu gambar grid (2 frame per detik = 30 frame dalam grid 6x5):
```bash
#!/usr/bin/env bash
# Usage: contact_sheet.sh <video_15s.mp4> [out.jpg]
set -e
in="$1"; out="${2:-contact_sheet_15s.jpg}"
[ -f "$in" ] || { echo "file not found: $in"; exit 1; }
ffmpeg -v error -y -i "$in" -vf "fps=2,scale=480:-1,tile=6x5" -frames:v 1 "$out"
echo "saved: $out (30 frames, 0.5s apart)"
```
*Catatan: Minta pengguna mengonfirmasi audio secara manual karena AI berbasis teks/gambar tidak dapat mendengar suara narasi—terutama memastikan ucapan narator berhenti pada detik ke-13.*

## Langkah 2: Daftar Periksa Kualitas (Checklist 15 Detik)
1. **Teks Layar:** Muncul tepat waktu sesuai *beat*, terbaca jelas, tidak ada kata yang hilang, dan tidak ada nama file aset (seperti `Aula-Istana`) yang muncul di layar.
2. **Konsistensi Karakter:** Pakaian dan rambut sesuai aset referensi; karakter tidak saling bertukar atribut.
3. **Status Objek:** Aturan *state lock* dipatuhi penuh dari detik ke-0 hingga detik ke-15.
4. **Kelengkapan Aksi:** Semua aksi penting (berlutut, menarik benda, terjatuh) benar-benar terjadi dan tidak terpotong.
5. **Kepadatan Gerak (Termasuk Detik 13–15):** Tidak ada bagian video yang membeku (*freeze*) pada 2 detik terakhir saat narator berhenti bicara, dan transisi kerajinan tangan antar-*beat* berjalan mulus.
6. **Batas Berhenti Audio Narasi di Detik ke-13 (Konfirmasi Pengguna):** Setiap baris narasi diucapkan tepat satu kali, berurutan, dan **berhenti sepenuhnya paling lambat di detik ke-13** (menyisakan 2 detik jeda tanpa ucapan di detik 13–15).

## Langkah 3: Tabel Diagnosis & Perbaikan (Failure Log)

| Masalah yang Terjadi | Penyebab Utama | Solusi Perbaikan Prompt |
|---|---|---|
| Suara narator melewati detik ke-13 atau terpotong di detik ke-15 | Jumlah kata melebihi kapasitas 13 detik (>32 kata) atau Beat 5 masih diberi baris ucapan | Pangkas naskah menjadi maksimal 25–32 kata (untuk *Standard*), pindahkan semua dialog ke Beat 1–4 (`0–13s`), dan kosongkan dialog pada Beat 5 (`13–15s`) dengan instruksi `[SILENT - Voiceover completely stops at 13s]`. |
| Video membeku (*freeze*) pada 2 detik terakhir (detik 13–15) | Deskripsi Beat 5 terlalu pasif karena tidak ada narasi | Tambahkan aksi visual penutup eksplisit pada Beat 5 (`13–15s`) seperti ekspresi karakter, elemen latar bergerak, dan gerakan kamera perlahan. |
| Ruangan atau karakter tidak mirip aset referensi | Aset diunggah ke proyek tetapi tidak dilampirkan ke sesi generasi | Lampirkan referensi langsung ke generasi dan pilih melalui daftar `@`. |
| Latar terlihat seperti kotak maket di atas meja ada gunting/benang | Menggunakan kata *"diorama"* atau *"tabletop"* | Hapus kata miniatur; wajibkan *"full-frame, eye-level, edge to edge, no workspace"*. |
| Karakter berubah mirip tokoh terkenal (mis. Sinterklas) | Kombinasi warna ikonik (merah + bulu putih) | Ubah kombinasi warna dan tambahkan pengecualian (*"no fur"*). |
| Narasi tidak sinkron dengan gambar | Narasi ditaruh di blok terpisah di luar struktur *beat* | Masukkan `Narrator says:` ke dalam masing-masing Beat 1–4 (`0–13s`). |
| Narasi mengulang kalimat yang sama dua kali | Ada *beat* di dalam rentang `0–13s` yang dibiarkan kosong tanpa dialog | Pastikan Beat 1 sampai Beat 4 masing-masing memiliki baris `Narrator says:` dan tegaskan *"each line exactly once, in order"*. |
| Nama file aset muncul sebagai teks di layar | Menulis nama file (mis. `Churchyard-Stone`) di dalam deskripsi *beat* | Gunakan nama deskriptif biasa di isi *beat* (*"the churchyard"*) dan larang nama file di *Text rule*. |
| Teks layar tidak muncul atau terlalu kecil | Teks dideskripsikan sebagai huruf kecil | Wajibkan *"large cream [material] letters that build word by word at the top of the frame"*. |
| Karakter tertukar pakaian atau salah pelaku aksi | Dua karakter terlalu mirip atau terlalu banyak aksi dalam 1 *beat* | Tambahkan *Character rule* berisi ciri eksklusif & batasi maksimal 1 aksi besar per *beat*. |
| Objek berpindah posisi secara ajaib | Tidak ada penguncian status objek (*State Lock*) | Tambahkan aturan eksplisit kapan objek diam dan kapan objek berpindah tangan. |

**Aturan Perbaikan:** Jangan mengedit klip yang rusak; perbaiki *prompt*-nya, *generate* ulang sesi tersebut, dan salin perbaikannya ke sesi-sesi berikutnya.
