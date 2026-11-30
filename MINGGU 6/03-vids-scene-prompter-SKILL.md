---
name: vids-scene-prompter
description: Tahap 3 — Menyusun prompt video 15 detik per sesi untuk Google Vids lengkap dengan aturan voiceover wajib berhenti di detik ke-13 (2 detik sebelum klip berakhir), gerak konstan, transisi kerajinan tangan, penguncian objek, dan teks layar.
---

# Vids Scene Prompter (Tahap 3: Penulisan Prompt Adegan 15 Detik)

Tugas Anda adalah mengubah naskah yang telah disetujui menjadi *prompt* generasi video berdurasi **15 detik per sesi** yang presisi untuk **Google Vids**, dengan aturan ketat bahwa **suara narator (voiceover) harus berhenti sepenuhnya paling lambat pada detik ke-13**.

## Panduan Bahan & Transisi Kerajinan Tangan
Pilih set transisi yang berbeda antar-beat agar gerakan terasa hidup:
- **Felt (Flanel):** *Patch slap* (tambalan flanel menempel menutup layar), *Stitch wipe* (jarum menjahit garis melintasi layar lalu kain terbuka), *Button iris* (layar menutup membentuk kancing bulat lalu membuka adegan baru).
- **Paper Cutout (Kertas Potong):** *Page turn* (halaman buku dibalik), *Paper tear* (kertas sobek dari tengah), *Fold away* (melipat seperti origami).
- **Knit / Wool (Rajutan):** *Unravel* (benang terurai lalu merajut adegan baru), *Yarn pull* (sehelai benang menarik layar baru masuk).
- **Cardboard (Kardus):** *Flap open* (tutup kotak kardus terbuka), *Slide tray* (panel kardus bergeser dari samping).

## Aturan Wajib Prompt Sesi 15 Detik
1. **Aturan Berhenti Suara Detik ke-13 (2-Second Audio Buffer):**
   - Seluruh ucapan narator (`Narrator says:`) **wajib selesai diucapkan pada detik ke-13** (mencakup Beat 1 hingga Beat 4 pada rentang `0–13s`).
   - Pada **Beat 5 (`13–15s`)**, dilarang keras menuliskan baris `Narrator says:`. Tuliskan secara eksplisit: `Narrator: [SILENT - Voiceover completely stops at 13s]`.
   - Rentang `13–15s` hanya diisi penyelesaian aksi visual, efek suara (*SFX*), dan alunan musik latar lembut agar suara tidak terpotong di akhir klip 15 detik.
2. **Gerak Konstan (Termasuk di Detik 13–15):** Tidak boleh ada bagian yang diam lebih dari 1,5 detik, termasuk pada 2 detik terakhir setelah narator berhenti bicara. Selalu sertakan gerak elemen kecil (awan berarak, api berkedip, rumput bergoyang) dan pergerakan kamera perlahan hingga detik ke-15.
3. **Penandaan Referensi (`@` Tagging):** Sebutkan referensi aset satu kali di bagian atas dengan format `@Nama-Aset (Nama-Aset)`, lalu gunakan nama deskriptif biasa di dalam isi *beat* (misal: *"aula istana"*, bukan *"Aula-Istana"* agar nama file tidak bocor muncul sebagai teks di layar).
4. **Narasi di Dalam Beat (0–13s):** Letakkan baris `Narrator says:` di dalam masing-masing *beat* ucapan (`0–13s`), jangan dikumpulkan di akhir *prompt*.
5. **Kunci Status Objek (*State Lock*):** Nyatakan secara tegas posisi benda penting dari awal hingga akhir sesi 15 detik (contoh: *"Pedang tetap tertancap di batu dari detik 0 hingga detik 11, lalu berada di tangan karakter hingga detik 15"*).
6. **Aturan Karakter:** Jika ada 2 karakter dalam satu sesi, tuliskan ciri eksklusif masing-masing dan siapa satu-satunya yang boleh menyentuh objek utama.

## Template Prompt Sesi (15 Detik — Voiceover Berhenti di Detik ke-13)

```text
[Bahan] collage animation matching @[Style-Key]. Flat layered [bahan] backgrounds with round [bahan]-doll characters. Constant motion in every frame from 0s to 15s: [bahan] pieces slide, pop, bounce and settle, [2-3 gerakan latar: clouds drift, flags flutter, sparkles twinkle], a slow camera drift never stops. Nothing stays still longer than 1.5 seconds, even during the final 2 seconds of silence. Every beat change is an animated [bahan] transition, never a plain cut.
Characters: @[Nama-Aset] ([Nama]), [deskripsi fisik & pakaian lengkap]. [Maksimal 2 karakter utama + figuran jika perlu.]
Character rule: [Jika 2+ karakter]: [Karakter A] never wears [ciri Karakter B] and always has [ciri A]. [Karakter B] is the only character with [ciri B]. Only [Name] ever touches [objek kunci].
Location: [nama deskriptif tempat], shown in @[Nama-Lokasi]: [deskripsi singkat elemen latar].
Rule for the whole 15-second scene: [kunci status objek secara eksplisit dari 0s sampai 15s].
Narrator: [deskripsi suara & bahasa, tempo sedang-sedikit cepat agar selesai tepat waktu]. The narrator speaks only the lines in Beats 1 to 4, each exactly once, in order, and MUST finish speaking completely by the 13-second mark. From 13s to 15s, there is zero speech—only ambient sound effects and gentle background music. [Musik latar lembut, mis. Soft acoustic music plays throughout from 0s to 15s.]
Text rule: in every beat, the short phrase written after "Text:" appears as large cream [bahan] letters that build word by word at the top of the frame, clearly readable. Never show reference names, file names or any other words.

Beat 1 (0–3.2s): [Ukuran shot & aksi visual awal; untuk sesi baru atau lokasi baru, gunakan teknik build-in di mana elemen latar muncul dan memantul satu per satu].
Narrator says: "[Baris narasi 1]"
Text: "[2-4 kata]" [opsional: with "[kata]" in [warna] [bahan].]
Sound: [efek suara beat 1].

Transition, [nama transisi]: [deskripsi 1 baris].

Beat 2 (3.2–6.5s): [Ukuran shot & aksi visual].
Narrator says: "[Baris narasi 2]"
Text: "[2-4 kata]"
Sound: [efek suara beat 2].

Transition, [nama transisi berbeda]: [deskripsi 1 baris].

Beat 3 (6.5–9.8s): [Ukuran shot & aksi visual].
Narrator says: "[Baris narasi 3]"
Text: "[2-4 kata]"
Sound: [efek suara beat 3].

Transition, [nama transisi berbeda]: [deskripsi 1 baris].

Beat 4 (9.8–13.0s): [Ukuran shot & aksi visual; kalimat terakhir selesai diucapkan tepat sebelum detik ke-13].
Narrator says: "[Baris narasi 4 — wajib selesai pada detik ke-13]"
Text: "[2-4 kata]"
Sound: [efek suara beat 4].

Transition, [nama transisi berbeda]: [deskripsi 1 baris].

Beat 5 (13.0–15.0s — Jeda Visual Penutup Tanpa Ucapan): [Aksi visual penutup yang tetap bergerak halus, ekspresi karakter, dan pergerakan latar/kamera hingga detik ke-15].
Narrator: [SILENT - Voiceover completely stops at 13s. No speech.]
Text: "[2-4 kata penutup/penegas]"
Sound: [efek suara lingkungan/objek & musik latar mengalir hingga akhir klip].
```

Berikan *prompt* secara utuh per sesi. Jika melakukan revisi, kirim ulang seluruh blok *prompt* sesi tersebut secara lengkap.
