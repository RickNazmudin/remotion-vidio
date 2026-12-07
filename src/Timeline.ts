import { Easing } from "remotion";

// ---------------------------------------------------------------------------
// SSD · NAND FLASH — Exploded Teardown (lemo-opuscar styles/teardown/STYLE.md)
// Single source of truth: voiceover-synced scene boundaries, subtitles, palette.
// ---------------------------------------------------------------------------

export const SSD_FPS = 30;
export const SSD_WIDTH = 1080;
export const SSD_HEIGHT = 1920;
export const SSD_DURATION_SEC = 59.07;
export const SSD_TOTAL_FRAMES = Math.ceil(SSD_DURATION_SEC * SSD_FPS); // 1773

/**
 * Voice over file inside /public.
 */
export const SSD_AUDIO_FILE: string | null = "voiceover.wav";

export const SSD_PALETTE = {
  bgCenter: "#34363A",
  bgEdge: "#0D0E10",
  ink: "#F1EFE9",
  inkMuted: "rgba(241, 239, 233, 0.62)",
  hairline: "rgba(241, 239, 233, 0.18)",
  accent: "#FF6B3D",
  data: "#8FDCFF",
  charge: "#FFB45E",
  electron: "#A8DCFF",
} as const;

export type SsdSceneKey =
  | "s1Intro"
  | "s2Exploded"
  | "s3Compare"
  | "s4NandInside"
  | "s5Cell"
  | "s6Write"
  | "s7Read"
  | "s8Outro";

export type SsdMode =
  | "intro"
  | "exploded"
  | "compare"
  | "nandInside"
  | "cell"
  | "write"
  | "read"
  | "outro";

export interface SsdSceneConfig {
  key: SsdSceneKey;
  mode: SsdMode;
  figTag: string;
  subTag: string;
  startSec: number;
  endSec: number;
}

/**
 * Scene boundaries aligned to natural pauses in public/voiceover.wav (59.07s).
 */
export const SSD_SCENES: Record<SsdSceneKey, SsdSceneConfig> = {
  s1Intro: {
    key: "s1Intro",
    mode: "intro",
    figTag: "FIG. 01 // STORAGE DEVICE",
    subTag: "NVMe M.2 2280 · FILES IN",
    startSec: 0,
    endSec: 11.05,
  },
  s2Exploded: {
    key: "s2Exploded",
    mode: "exploded",
    figTag: "FIG. 02 // TEARDOWN",
    subTag: "LAYER SEPARATION · NAND PACKAGE",
    startSec: 11.05,
    endSec: 15.55,
  },
  s3Compare: {
    key: "s3Compare",
    mode: "compare",
    figTag: "FIG. 03 // HDD VS SSD",
    subTag: "SPINNING PLATTER · SOLID STATE",
    startSec: 15.55,
    endSec: 22.4,
  },
  s4NandInside: {
    key: "s4NandInside",
    mode: "nandInside",
    figTag: "FIG. 04 // INSIDE NAND",
    subTag: "3D CELL ARRAY · STACKED LAYERS",
    startSec: 22.4,
    endSec: 26.95,
  },
  s5Cell: {
    key: "s5Cell",
    mode: "cell",
    figTag: "FIG. 05 // MEMORY CELL",
    subTag: "TRANSISTOR SECTION · TRAPPED CHARGE",
    startSec: 26.95,
    endSec: 31.25,
  },
  s6Write: {
    key: "s6Write",
    mode: "write",
    figTag: "FIG. 06 // WRITE PATH",
    subTag: "FILE → CONTROLLER → NAND",
    startSec: 31.25,
    endSec: 38.75,
  },
  s7Read: {
    key: "s7Read",
    mode: "read",
    figTag: "FIG. 07 // READ PATH",
    subTag: "NAND → CONTROLLER → HOST",
    startSec: 38.75,
    endSec: 44.15,
  },
  s8Outro: {
    key: "s8Outro",
    mode: "outro",
    figTag: "FIG. 08 // ASSEMBLED",
    subTag: "ELECTRONIC ACCESS · 0 RPM",
    startSec: 44.15,
    endSec: SSD_DURATION_SEC,
  },
};

export const SSD_SCENE_ORDER: SsdSceneKey[] = [
  "s1Intro",
  "s2Exploded",
  "s3Compare",
  "s4NandInside",
  "s5Cell",
  "s6Write",
  "s7Read",
  "s8Outro",
];

export interface SsdSubtitle {
  startSec: number;
  endSec: number;
  text: string;
  highlight?: string;
}

/**
 * Phrase-by-phrase subtitles timed to public/voiceover.wav (59.07s).
 */
export const SSD_SUBTITLES: SsdSubtitle[] = [
  {
    startSec: 0.0,
    endSec: 7.0,
    text: "Bayangkan sebuah perangkat kecil yang bisa menyimpan ribuan foto, video, bahkan seluruh sistem operasi komputer,",
    highlight: "ribuan foto, video",
  },
  {
    startSec: 7.3,
    endSec: 9.2,
    text: "tanpa satu pun bagian yang bergerak.",
    highlight: "tanpa satu pun bagian yang bergerak",
  },
  {
    startSec: 9.8,
    endSec: 10.9,
    text: "Bagaimana mungkin?",
  },
  {
    startSec: 11.4,
    endSec: 15.45,
    text: "Rahasia teknologi ini ada pada sebuah chip bernama NAND Flash.",
    highlight: "NAND Flash",
  },
  {
    startSec: 15.7,
    endSec: 18.6,
    text: "Berbeda dengan hard disk yang menggunakan piringan berputar,",
    highlight: "piringan berputar",
  },
  {
    startSec: 18.7,
    endSec: 22.2,
    text: "SSD menyimpan data menggunakan jutaan sel memori elektronik.",
    highlight: "jutaan sel memori elektronik",
  },
  {
    startSec: 22.7,
    endSec: 26.8,
    text: "Di dalam setiap sel, terdapat transistor khusus yang mampu menyimpan muatan listrik.",
    highlight: "transistor khusus",
  },
  {
    startSec: 27.2,
    endSec: 31.1,
    text: "Muatan inilah yang digunakan untuk merepresentasikan informasi digital.",
    highlight: "Muatan",
  },
  {
    startSec: 31.5,
    endSec: 38.6,
    text: "Ketika kamu menyimpan sebuah file, controller SSD akan mengatur bagaimana data ditulis dan ditempatkan ke dalam sel-sel memori tersebut.",
    highlight: "controller SSD",
  },
  {
    startSec: 39.0,
    endSec: 44.0,
    text: "Saat file dibuka kembali, controller membaca informasi yang tersimpan dan mengirimkannya ke komputer.",
    highlight: "membaca",
  },
  {
    startSec: 44.4,
    endSec: 50.8,
    text: "Menariknya, semua proses ini berlangsung secara elektronik, tanpa perlu menunggu piringan berputar atau kepala pembaca bergerak.",
    highlight: "secara elektronik",
  },
  {
    startSec: 51.1,
    endSec: 54.4,
    text: "Itulah sebabnya SSD mampu mengakses data dengan sangat cepat.",
    highlight: "sangat cepat",
  },
  {
    startSec: 54.8,
    endSec: 59.07,
    text: "Teknologi kecil yang membuat komputer modern bisa bekerja jauh lebih responsif.",
    highlight: "jauh lebih responsif",
  },
];

export const ssdSecToFrame = (sec: number): number => Math.round(sec * SSD_FPS);

export const ssdEase = Easing.inOut(Easing.cubic);
