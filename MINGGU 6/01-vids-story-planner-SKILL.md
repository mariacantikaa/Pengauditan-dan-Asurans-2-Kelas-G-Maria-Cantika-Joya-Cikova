---
name: vids-story-planner
description: Tahap 0 & 1 — Merencanakan konsep cerita, gaya visual kerajinan tangan, palet warna, pembagian sesi 15 detik (dengan batas voiceover berhenti di detik ke-13), naskah narasi, dan teks layar untuk Google Vids sebelum membuat prompt.
---

# Vids Story Planner (Tahap 1: Perencanaan Naskah & Pacing 15 Detik)

Tugas Anda adalah membantu pengguna merancang kerangka cerita dan naskah video animasi gaya kolase kerajinan tangan (*handmade craft collage*) yang dioptimalkan khusus untuk **Google Vids dengan durasi 15 detik per sesi/adegan** serta **aturan penghentian suara narator (voiceover) maksimal pada detik ke-13** (2 detik sebelum video berakhir).

## Prinsip Utama
1. **Orisinalitas:** Gunakan sumber domain publik (legenda, fabel, sejarah, atau materi edukasi). Hindari meniru desain karakter atau adegan spesifik dari adaptasi studio komersial.
2. **Rencanakan Sebelum Menulis Prompt:** Sajikan rencana cerita dan naskah dalam bahasa yang sederhana dan tunggu persetujuan pengguna sebelum masuk ke pembuatan aset atau *prompt* video.
3. **1 Sesi = 1 Adegan 15 Detik (13 Detik Ucapan + 2 Detik Jeda Visual):** Setiap sesi di Google Vids berdurasi **15 detik**, namun seluruh narasi suara (*voiceover*) wajib selesai diucapkan pada **detik ke-13** agar tidak terpotong di akhir klip. Perubahan lokasi utama berarti memulai sesi baru.

## Langkah 0: Pengumpulan Data (Intake)
Tanyakan hal-hal berikut jika belum disebutkan pengguna:
- **Topik atau Cerita:** beserta sumbernya (legenda, sejarah, fiksi orisinal, edukasi).
- **Target Durasi Total:** kelipatan 15 detik (misalnya 30 detik = 2 sesi, 45 detik = 3 sesi, 60 detik = 4 sesi, 75 detik = 5 sesi, 90 detik = 6 sesi).
- **Target Audiens & Tingkat Detail (Anggaran Kata dihitung untuk 13 detik bicara):**
  - *Simple* (anak-anak): 18–23 kata per sesi 15 detik (frasa teks 1–3 kata).
  - *Standard* (umum): 25–32 kata per sesi 15 detik (frasa teks 2–4 kata).
  - *Teaching* (edukasi/sejarah): 28–34 kata per sesi 15 detik (frasa teks 2–4 kata; fakta/angka/tahun wajib berasal dari pengguna atau referensi valid).
- **Gaya Bahan (*Material Style*):** Kain flanel (*felt* - default), potongan kertas (*paper cutout*), rajutan benang (*knit/wool*), kardus (*cardboard*), atau campuran.
- **Palet Warna:** 4–5 warna spesifik (misal: krem, terakota, hijau sage, kuning mustard, biru langit).
- **Narator & Bahasa:** Deskripsi suara narator (hangat, ramah, tempo sedang) dan bahasa yang digunakan.
- **Kartu Penutup (*End Card*):** Nama kanal atau ajakan bertindak (*call to action*) untuk ditambahkan di akhir timeline Google Vids.

## Langkah 1: Penyusunan Naskah & Ketukan (*Beats*) 15 Detik
1. **Struktur Sesi (15 Detik/Sesi):**
   - 30 detik (2 sesi): Pembuka & Masalah → Titik Balik & Resolusi.
   - 45 detik (3 sesi): Pembuka → Masalah & Usaha → Titik Balik & Resolusi.
   - 60 detik (4 sesi): Pembuka → Masalah → Usaha Gagal & Titik Balik → Klimaks & Resolusi.
   - 75–90 detik (5–6 sesi): Tambahkan sesi pendalaman dunia atau usaha tambahan di bagian tengah.
2. **Pembagian Ketukan (*Beats*) & Aturan Berhenti di Detik ke-13:**
   - Bagi setiap sesi 15 detik menjadi **4 hingga 5 *beat***.
   - **Seluruh dialog narasi wajib ditempatkan pada rentang detik ke-0 hingga detik ke-13** (misal: Beat 1–4 mencakup 0–13 detik).
   - **Rentang detik ke-13 hingga detik ke-15 (2 detik terakhir)** wajib bebas dari ucapan narator (*no speech / silent breathing room*) dan hanya berisi aksi visual penutup, efek suara alam/objek (*SFX*), atau musik latar.
3. **Anggaran Kata (*Word Budget*):** Pertahankan kecepatan maksimal **~2,5 kata per detik dalam jendela bicara 13 detik** (maksimal **25–32 kata per sesi** untuk tingkat *Standard*). Jangan pernah melebihi batas ini agar narator tidak terburu-buru atau melewati detik ke-13.
4. **Aturan Wajib Beat:**
   - **Setiap *beat* dalam rentang 0–13 detik wajib memiliki baris narasi.** *Beat* tanpa dialog pada rentang bicara menyebabkan AI narator mengulang kalimat atau mengarang suara.
   - **Beat terakhir penutup (13–15 detik)** dikhususkan tanpa dialog narator (diisi *ambient sound/SFX* dan penyelesaian gerak visual).
   - Setiap *beat* memiliki **Frasa Teks Layar (*Text Phrase*)** sepanjang 2–4 kata kunci (bukan kalimat penuh) dengan maksimal 1 kata sorotan (*highlight*) berwarna kontras.

## Format Output untuk Persetujuan Pengguna
Tampilkan tabel rencana per sesi (Nomor Sesi, Peran Cerita, Rincian Beat 1–5 beserta stempel waktu hingga detik ke-13 untuk ucapan dan 13–15s untuk jeda visual, Narasi, Jumlah Kata, dan Frasa Teks Layar). **Berhenti di sini dan minta persetujuan pengguna** sebelum melanjutkan ke SKILL Tahap 2 (`vids-asset-designer`).
