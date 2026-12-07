# Panduan Workflow Lemo-Opuscar + Remotion di Gemini Web

Dokumen ini adalah **panduan lengkap dan template prompt** agar Anda bisa menggunakan **Gemini Web** (atau **Gemini Gems**) untuk membuat video Remotion dengan berbagai **tema** dan **gaya visual** dari library `lemo-opuscar` (`.agent/skills/lemo-opuscar/styles/<nama-style>/STYLE.md`).

---

## 1. File Apa yang Harus Di-upload ke Gemini Web?

Setiap kali memulai proyek baru di Gemini Web, **upload 2–3 file ini di pesan pertama**:
1. **File ini**: `GEMINI_WEB_WORKFLOW.md` (agar Gemini paham arsitektur Remotion & aturan penyutradaraan).
2. **File gaya visual pilihan Anda**: `.agent/skills/lemo-opuscar/styles/<slug>/STYLE.md`
   - Contoh:
     - `styles/teardown/STYLE.md` → **Exploded Teardown** (gelap grafit, material realistis, dimensi teknis, indeks `01`, `02`)
     - `styles/precise-mechanism/STYLE.md` → **Color-Coded Mechanism** (latar krem `#F3F0EA`, kode warna per sistem, *section cut* arsir 45°)
     - `styles/blueprint/STYLE.md` → **Engineering Blueprint**
     - `styles/assembly-line-diagram/STYLE.md` → **Assembly-Line Diagram**
     - `styles/dark-keynote/STYLE.md` → **Dark Tech Keynote**
   - *(Opsional)* Jika ada file `voiceover.wav` atau transkrip + timestamp-nya, upload juga agar animasi langsung sinkron dengan narasi.
   - **Jangan upload `DEMO.md` di awal.** Biarkan Gemini menulis konsep/treatment untuk topik Anda terlebih dahulu supaya ceritanya tidak meniru demo.

---

## 2. Prompt Siap Pakai untuk Gemini Web (Copy-Paste)

Salin template di bawah ini dan isi bagian `[...]` sesuai topik & gaya yang Anda inginkan:

```markdown
Saya ingin membuat video animasi edukasi/explainer di Remotion (1080×1920, 30 fps) dengan:
- **Topik**: [TULIS TOPIK ANDA, misal: Cara Kerja Mesin Jet / Proses Pembuatan Kopi Espresso / Anatomi Kamera Mirrorless]
- **Gaya Visual**: [NAMA GAYA, misal: Exploded Teardown / Color-Coded Mechanism] (lihat file `STYLE.md` terlampir)
- **Bahasa**: Bahasa Indonesia
- **Durasi / Voice Over**: [Misal: 60 detik / atau "gunakan file voiceover terlampir dan petakan timestamp per frasa"]

Ikuti workflow di `GEMINI_WEB_WORKFLOW.md`:
1. Tahap 1 — Buat **TREATMENT.md** singkat terlebih dahulu (struktur cerita, daftar scene, rencana kamera, dan pemetaan beat voiceover detik-per-detik). Tunggu persetujuan saya sebelum menulis kode.
2. Tahap 2 — Setelah saya setujui, buatkan kode lengkap yang langsung kompatibel dengan struktur project Remotion saya (`src/timeline.ts`, `src/components/SceneShell.tsx`, `src/components/<Diagram>.tsx`, `src/scenes/Scene01..N.tsx`, dan `src/Root.tsx`).
```

---

## 3. Aturan Penyutradaraan (Ringkasan `DIRECTOR.md` + `AGENTS.md`)

Gemini Web **wajib** mematuhi prinsip berikut agar hasilnya tidak terasa seperti slide PowerPoint biasa:

1. **`STYLE.md` adalah hukum visual yang tetap**:
   - Pertahankan 100% aturan palet warna, jenis tipografi, aturan outline/shading, cara transisi, dan tata letak subtitle dari `STYLE.md` yang dilampirkan.
   - Jika `STYLE.md` mencontohkan teks dwibahasa (Mandarin/Inggris), ubah menjadi **bahasa film yang diminta user** (misal Bahasa Indonesia penuh, dengan istilah teknis yang relevan).
2. **Satu timeline sebagai pusat kebenaran (`src/timeline.ts`)**:
   - Batas antar-scene (`SCENES`) **harus mengikuti jeda alami kalimat voice over**, jangan memotong kalimat di tengah.
   - Subtitle (`SUBTITLES`) dipecah per frasa pendek (1–2 baris) dengan `startSec` dan `endSec` yang presisi, serta kata kunci `highlight` yang diberi warna aksen.
3. **Koreografi visual berbasis beat suara**:
   - Setiap kali narator menyebut nama komponen atau aksi tertentu, komponen tersebut harus menjadi fokus utama (kamera bergerak/zoom ke sana, warna/aksen menyala, dan *leader callout* muncul menunjuk bagian itu).
   - Gunakan **satu callout utama per momen** (jangan menampilkan 5 label sekaligus di tengah penjelasan agar penonton tidak bingung).
4. **Gerakan deterministik & halus**:
   - Semua animasi di Remotion harus bergantung penuh pada `useCurrentFrame()` (dilarang `Math.random()` tanpa seed atau `Date.now()`).
   - Gunakan easing halus (`Easing.inOut(Easing.cubic)`) untuk pergerakan kamera, dan integrasikan kecepatan secara deterministik jika ada bagian yang melambat atau berhenti (seperti *slow-motion* atau rem terkunci).
5. **Larangan umum**:
   - Jangan biarkan kotak callout atau label keluar dari tepi layar (`1080×1920`) saat kamera sedang zoom-in.
   - Jangan biarkan garis *leader* bersilangan dengan teks label.
   - Jangan meletakkan elemen penting di area subtitle bawah (`bottom: 120–240px`).

---

## 4. Arsitektur Project Remotion (Target Output Kode)

Saat masuk ke **Tahap 2 (Penulisan Kode)**, arahkan Gemini Web untuk menghasilkan file-file dengan kontrak berikut agar langsung jalan di template ini:

| File | Tugas Utama |
| :--- | :--- |
| `src/timeline.ts` | Menyimpan `FPS = 30`, `WIDTH = 1080`, `HEIGHT = 1920`, `AUDIO_DURATION_SEC`, `TOTAL_FRAMES`, objek `SCENES` (startSec/endSec tiap scene), array `SUBTITLES`, dan objek `PALETTE` sesuai `STYLE.md`. |
| `src/components/BrandMark.tsx` | Logo/identitas studio di header yang menyesuaikan warna latar gaya yang dipilih. |
| `src/components/SceneShell.tsx` | Pembungkus tiap scene: background sesuai `STYLE.md`, header teknis (`figTag`, `titleTag`, `statusReadout`), wrapper kamera 2D (`x`, `y`, `zoom`, `roll`, `shake`), dan renderer **subtitle otomatis** yang membaca `SUBTITLES` berdasarkan `sceneStartSec + frame / fps`. |
| `src/components/<Subject>Diagram.tsx` | Komponen SVG utama objek/mekanisme dengan props: `mode`, `focusPart`, `calloutProgress`, `explodedAmount`, `cutProgress`, serta parameter gerak mekanis deterministik. |
| `src/scenes/Scene01...tsx` | Tiap scene mengatur kamera, `focusPart` per sub-beat waktu lokal (`t = frame / fps`), dan meneruskan state ke `<Subject>Diagram`. |
| `src/Root.tsx` | Menggabungkan `<Audio src={staticFile("voiceover.wav")} />` dengan `<Sequence>` untuk setiap scene berdasarkan `secToFrame(SCENES.<key>.startSec)`. |

---

## 5. Tips Jika Menggunakan Audio Voice Over Sendiri

1. Jika Anda sudah punya `voiceover.wav` di folder `public/`:
   - Upload file audio tersebut ke Gemini Web (Gemini bisa mendengarkan audio secara langsung) dan minta:
     > *"Tolong transkripsikan audio ini lengkap dengan timestamp detik mulai dan selesai untuk setiap kalimat/frasa, lalu jadikan dasar `SCENES` dan `SUBTITLES` di `src/timeline.ts`."*
2. Setelah kode di-copy ke project lokal Anda:
   - Jalankan `npm run lint` untuk memastikan tidak ada error TypeScript/ESLint.
   - Render beberapa still frame kunci dengan `npx remotion still <CompositionId> out/cek.png --frame=<angka>` untuk memastikan tidak ada teks terpotong sebelum render video penuh (`npx remotion render <CompositionId> out/video.mp4`).

---

## 6. Tip Tambahan: Buat Menjadi "Gemini Gem"
Jika Anda sering membuat video di Gemini Web, buatlah **Gem** baru di Gemini Web bernama **"Lemo-Opuscar Remotion Director"**, lalu tempelkan seluruh isi file `GEMINI_WEB_WORKFLOW.md` ini ke dalam **Instructions** Gem tersebut.
Dengan begitu, setiap kali memulai proyek baru, Anda cukup:
1. Upload `styles/<pilihan-gaya>/STYLE.md` (+ `voiceover.wav` jika ada),
2. Tulis topik video Anda,
3. Dan Gem tersebut otomatis langsung memahami seluruh workflow-nya!
