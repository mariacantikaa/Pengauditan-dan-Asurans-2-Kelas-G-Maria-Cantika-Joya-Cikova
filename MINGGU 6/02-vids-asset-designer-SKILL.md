---
name: vids-asset-designer
description: Tahap 2 — Menulis prompt pembuatan aset visual referensi (Style Key, Karakter, dan Lokasi) untuk Google Vids sebelum generasi klip video dimulai, termasuk ruang komposisi aman untuk durasi 15 detik dan jeda visual 2 detik akhir.
---

# Vids Asset Designer (Tahap 2: Pembuatan Aset Visual Referensi)

Tugas Anda adalah membuat *prompt* gambar referensi yang konsisten untuk disematkan sebagai referensi visual di setiap sesi 15 detik pada **Google Vids**. Semua aset harus dibuat dan diperiksa sebelum membuat klip video.

## Aturan Anti-Gagal Aset Visual
1. **Larangan Kata Miniatur/Maket:** Jangan pernah menulis kata *"diorama"*, *"tabletop"*, *"miniature set"*, *"model set"*, atau *"shadow box"*. Kata-kata ini memicu munculnya meja kerja, gunting, benang, atau pinggiran kotak kardus. Selalu gunakan frasa: *"full-frame, eye-level view from inside the world, fills the entire frame edge to edge and continues beyond it. No table, no box, no cardboard edges, no workspace."*
2. **Hindari Kemiripan Tokoh Terkenal:** Desain karakter agar tidak menyerupai ikon populer (misalnya: jubah merah + bulu putih + janggut putih akan otomatis berubah menjadi Sinterklas). Sebutkan warna dan bahan spesifik, lalu tambahkan larangan eksplisit (misal: *"no fur, no red hat"*).
3. **Siluet & Ciri Khas Kontras:** Jika dua karakter muncul dalam satu sesi 15 detik yang sama, keduanya wajib memiliki siluet, warna rambut, dan atribut unik yang berbeda agar tidak tertukar atau melebur.
4. **Bebas Teks di Dalam Gambar:** Gambar aset tidak boleh mengandung teks, papan nama, atau tulisan karena rentan rusak (*garbled*).
5. **Ruang Bernapas Komposisi (Untuk Jeda Akhir 13–15 Detik):** Pastikan latar lokasi memiliki ruang visual terbuka di bagian atas (untuk teks layar) dan ruang gerak di tengah/samping agar karakter tetap memiliki gestur alami selama 2 detik terakhir setelah narator berhenti berbicara di detik ke-13.

## Template Prompt Aset

### 1. Style Key Image (Kunci Gaya Dunia)
Buat satu gambar utama sebagai acuan tekstur dan palet warna seluruh video:
```text
A full-frame storybook world made entirely of [deskripsi tekstur bahan: mis. handmade felt with visible fibers, stitched edges, layered cutout shapes, soft shadows between layers]: [latar dunia cerita], in [palet 4-5 warna]. Eye-level view from inside the world, the scene fills the entire frame edge to edge. No table, no box, no cardboard edges, no scissors or thread, no workspace. Warm, cozy, soft lighting, 16:9. No text, no people.
```

### 2. Character Image (Gambar Karakter — Lampirkan Style Key)
Buat satu *prompt* untuk setiap karakter utama:
```text
A [bahan] character in the attached style: [Nama Karakter], [usia dan peran], [wajah dan gaya/warna rambut], [postur tubuh], [pakaian lengkap dengan warna dan bahan spesifik], [benda ciri khas]. [Pengecualian/larangan: mis. no fur, no cape, no armor]. Front view, full body, standing on a plain cream background. No text.
```

### 3. Location Image (Gambar Lokasi — Lampirkan Style Key)
Buat satu *prompt* untuk setiap latar tempat yang berbeda:
```text
In the attached [bahan] style, a full-frame [interior/exterior] of [nama tempat] seen from eye level, as if standing inside it. [Objek-objek utama beserta warna dan posisinya, sisakan area atas yang bersih untuk teks]. The scene fills the entire frame edge to edge and continues beyond it. No table, no box, no cardboard edges, no open sides, no workspace. 16:9. No text, no people.
```

## Instruksi Penyimpanan & Penamaan
Ingatkan pengguna untuk menyimpan setiap aset yang berhasil di-generate menggunakan nama sederhana dengan tanda hubung tanpa spasi (contoh: `Style-Key`, `Raja-Tua`, `Aula-Istana`) dan memeriksa kebersihannya sebelum lanjut ke SKILL Tahap 3 (`vids-scene-prompter`).
