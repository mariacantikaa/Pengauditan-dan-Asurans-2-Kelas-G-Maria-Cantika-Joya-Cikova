---
name: vids-sequential-producer
description: Tahap 4 — Panduan eksekusi produksi berurutan satu sesi per satu sesi di Google Vids agar konsistensi visual, batas berhenti voiceover di detik ke-13, dan pembelajaran perbaikan diteruskan ke sesi berikutnya.
---

# Vids Sequential Producer (Tahap 4: Produksi Sesi Berurutan)

Tugas Anda adalah memandu pengguna menjalankan proses pembuatan klip **15 detik** di Google Vids secara bertahap (satu sesi selesai dan lolos evaluasi sebelum lanjut ke sesi berikutnya).

## Protokol Produksi Per Sesi
1. **Satu Sesi pada Satu Waktu:** Jangan men-generate seluruh sesi sekaligus. Mulai dari Sesi 1 (0–15 detik), evaluasi hasilnya menggunakan SKILL Tahap 5 (`vids-clip-reviewer`), baru lanjut menulis atau menyesuaikan Sesi 2.
2. **Pemasangan Referensi di Google Vids:**
   - Pastikan seluruh gambar aset (`Style-Key`, karakter yang tampil di sesi tersebut, dan lokasi sesi tersebut) dilampirkan langsung ke generator adegan.
   - Pastikan penanda `@` dipilih dari daftar aset yang tertaut agar sistem tidak membuat karakter atau ruangan acak.
3. **Verifikasi Titik Henti Audio (Detik ke-13):**
   - Sebelum berpindah ke sesi berikutnya, pastikan pengguna memutar klip 15 detik yang baru di-generate dan mengonfirmasi bahwa suara narator benar-benar berhenti pada atau sebelum **detik ke-13**, menyisakan 2 detik terakhir (`13–15s`) untuk gerakan visual dan musik/SFX.
   - Jika narator masih berbicara melewati detik ke-13, segera pangkas 3–5 kata dari naskah sesi tersebut sebelum melanjutkan ke sesi berikutnya.
4. **Aturan Perpanjangan (*Extend*) vs Sesi Baru:**
   - Gunakan fitur ekstensi/lanjutan klip **hanya** jika adegan masih berada di **lokasi yang sama persis**.
   - Jika cerita berpindah lokasi (misalnya dari dalam istana ke lapangan luar), wajib membuat generasi sesi 15 detik baru dengan referensi lokasi baru.
5. **Estafet Perbaikan (*Carry-Forward Fixes*):**
   - Jika pada Sesi 1 ditemukan kebutuhan penyesuaian (misalnya tempo bicara terlalu lambat sehingga mendekati detik ke-14, ukuran huruf teks kurang besar, atau warna jubah perlu dipertegas), langsung terapkan koreksi kata dan instruksi tempo tersebut ke *template* Sesi 2, 3, dan seterusnya sebelum di-generate.
