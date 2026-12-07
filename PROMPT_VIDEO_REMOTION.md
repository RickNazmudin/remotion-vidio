# Master Prompt — Pembuatan Video Remotion (Lemo-Opuscar)

> **Cara Pakai (untuk User):**
> 1. Taruh file audio voice over di `public/voiceover.wav`.
> 2. Isi bagian **Brief Proyek** di bawah (Judul/Topik, Gaya Visual, & Watermark/Brand), atau langsung sebutkan di chat.
> 3. Cukup kirim perintah ini di chat:
>    `Baca PROMPT_VIDEO_REMOTION.md lalu kerjakan sampai selesai untuk judul "[JUDUL]", gaya "[NAMA STYLE]", watermark "[NAMA WATERMARK / TANPA WATERMARK]".`

---

## Brief Proyek (Isi Sebelum Mulai)
- **Judul / Topik**: `[ISI JUDUL ATAU TOPIK VIDEO]`
- **Gaya Visual (`lemo-opuscar`)**: `[ISI NAMA STYLE / SLUG, misal: teardown]`
- **Watermark / Nama Brand**: `[ISI NAMA WATERMARK, misal: RICKZNM / FRIT STUDIO / TANPA WATERMARK]`
- **File Voice Over**: `public/voiceover.wav`
- **Format Output**: `1080×1920` (9:16), `30 fps`, bahasa Indonesia

### Daftar Slug Gaya Populer (`.agent/skills/lemo-opuscar/styles/<slug>/STYLE.md`)
- `teardown` — **Exploded Teardown** (3D gelap grafit, material realistis, lapisan terpisah, garis dimensi `mm`, indeks `01`, `02`)
- `precise-mechanism` — **Color-Coded Mechanism** (latar krem `#F3F0EA`, kode warna per sistem, *section cut* arsir 45°, kinematika mekanis)
- `blueprint` — **Engineering Blueprint** (biru teknik, garis putih presisi, proyeksi ortografis)
- `assembly-line-diagram` — **Assembly-Line Diagram** (diagram pabrik/alur proses potong-melintang, pipa berwarna, stasiun bernomor)
- `dark-keynote` — **Dark Tech Keynote** (presentasi produk gelap elegan, tipografi besar, kontras tinggi)
- `isometric-picture-book` — **Isometric Picture Book** (diorama isometrik 3D ilustratif)

---

## Instruksi Eksekusi untuk Agent (Kerjakan Otomatis Sampai Tuntas)

Saat user meminta mengerjakan file ini, **cek kelengkapan brief terlebih dahulu**:
- Jika **Watermark / Nama Brand** belum disebutkan oleh user (baik di pesan maupun di bagian Brief Proyek di atas), **tanyakan kepada user sekali** (apakah ingin memakai nama watermark/brand tertentu atau tanpa watermark) sebelum lanjut menulis kode.
- Setelah judul, gaya visual, watermark, dan `public/voiceover.wav` lengkap, **jalankan seluruh tahap berikut secara berurutan tanpa menunggu konfirmasi per langkah**:

### 1. Analisis Audio Voice Over (`public/voiceover.wav`)
- Dengarkan `public/voiceover.wav` menggunakan `read_file` untuk mendapatkan transkrip akurat per kalimat.
- Jalankan skrip Python `wave` + `struct` untuk mengukur **durasi total presisi** (detik & frame pada `30 fps`) serta seluruh **jeda hening** (`RMS < -34 dB`).
- Gunakan jeda alami tersebut sebagai batas antar-scene (`SCENES`) dan waktu muncul/hilang tiap segmen subtitle (`SUBTITLES`) agar tidak ada kalimat yang terpotong di tengah scene.

### 2. Kunci Aturan Gaya Visual (`STYLE.md`)
- Baca `.agent/skills/lemo-opuscar/styles/<slug>/STYLE.md` (dan `DIRECTOR.md` bila diperlukan).
- Terapkan 100% aturan palet warna, latar belakang, pencahayaan/material, tipografi, gaya subtitle, *camera grammar*, dan *pitfall* dari `STYLE.md` tersebut.
- Jika `STYLE.md` mencontohkan bahasa Inggris/Mandarin, gunakan **Bahasa Indonesia** sebagai bahasa utama layar dan subtitle.

### 3. Aturan Struktur Folder Project
- **Jangan membuat subfolder tema baru** (seperti `src/ssd/` atau `src/mouse/`).
- Letakkan seluruh file langsung di struktur standar:
  - `src/Root.tsx` — Registrasi `<Composition>` (`1080×1920`, `30 fps`, durasi = `TOTAL_FRAMES` dari audio)
  - `src/Timeline.ts` — *Single source of truth* untuk `FPS`, `WIDTH`, `HEIGHT`, `AUDIO_DURATION_SEC`, `TOTAL_FRAMES`, `AUDIO_FILE`, `PALETTE`, `SCENES`, dan `SUBTITLES`
  - `src/components/BrandMark.tsx` — Identitas studio / watermark di header (tampilkan teks watermark pilihan user, atau kembalikan `null` jika user memilih tanpa watermark)
  - `src/components/*Shell.tsx` — Header teknis, *telemetry readout*, background sesuai `STYLE.md`, dan subtitle sinkron audio
  - `src/components/*Scene.tsx` — Engine visual utama (Three.js 3D atau SVG mekanis deterministik berbasis `useCurrentFrame()`), *leader callout*, dan garis dimensi
  - `src/components/*Composition.tsx` — `<Audio src={staticFile("voiceover.wav")} />` + `<Sequence>` per scene
  - `src/scenes/Scene01*.tsx` .. `SceneNN*.tsx` — Koreografi kamera, *explode/cut*, dan fokus komponen tiap adegan

### 4. Standar Kualitas Visual & Mekanis
- Semua animasi wajib **deterministik** berbasis `useCurrentFrame()` (dilarang `Math.random()` tanpa seed atau `Date.now()`).
- Pastikan objek utama & monitor/komponen sekunder masuk utuh dalam *safe zone* vertikal `1080×1920` (tidak menabrak header atas `top: 52–160px` dan tidak tertutup subtitle bawah `bottom: 110–240px`).
- Pastikan garis *leader callout* menggunakan `textAnchor` yang tepat (`start` di kiri, `end` di kanan) agar garis tidak pernah bersilangan dengan teks.
- Hindari *crushed blacks* pada latar gelap dengan menambahkan *hemisphere fill* dan *rim light* agar siluet objek tetap terpisah tegas.

### 5. Verifikasi Wajib Sebelum Selesai
1. Jalankan `npm run lint` (`eslint src && tsc`) dan pastikan exit code `0` tanpa error/warning.
2. Render minimal **3–4 still frame kunci** (`npx remotion still <CompositionId> out/cek_1.png --frame=...`) yang mewakili adegan pembuka, *exploded/detail*, perbandingan/interaksi, dan penutup.
3. Periksa setiap still frame dengan `read_file`. Jika ada teks terpotong, callout menabrak objek terang, atau framing keluar layar, **perbaiki terlebih dahulu** lalu render ulang dan cek lagi sebelum melaporkan hasil ke user.
