import { CanvasTexture, SRGBColorSpace } from "three";
import { TINGGI_BIDANG_CM, LEBAR_BIDANG_CM } from "@/lib/bidang";
import { gambarBidang, type WarnaBidang } from "../gambarBidang";
import type { Pemandangan } from "../pemandangan";
import { LEBAR_LAYAR_CM, TINGGI_LAYAR_CM } from "./ruang";

const LEBAR_PIKSEL = 1216;
const TINGGI_PIKSEL = Math.round((LEBAR_PIKSEL * TINGGI_LAYAR_CM) / LEBAR_LAYAR_CM);
const TINGGI_MENU = 88;
const JARAK_TEPI = 32;
const TINGGI_BIDANG = TINGGI_PIKSEL - TINGGI_MENU - 2 * JARAK_TEPI;
const LEBAR_BIDANG = Math.round((TINGGI_BIDANG * LEBAR_BIDANG_CM) / TINGGI_BIDANG_CM);
const KIRI_PANEL = LEBAR_BIDANG + 2 * JARAK_TEPI;
const HURUF = '"Atkinson Hyperlegible", sans-serif';

type IsiLayar = {
  pemandangan: Pemandangan;
  level: number;
  /** null jika sudut badan tidak terbaca. */
  badanCondong: boolean | null;
};

function buatKanvas(lebar: number, tinggi: number): CanvasRenderingContext2D {
  const kanvas = document.createElement("canvas");
  kanvas.width = lebar;
  kanvas.height = tinggi;
  const ctx = kanvas.getContext("2d");
  if (!ctx) throw new Error("Kanvas 2D tidak didukung peramban ini.");
  return ctx;
}

function tulis(
  ctx: CanvasRenderingContext2D,
  teks: string,
  { x, y, ukuran, isi }: { x: number; y: number; ukuran: number; isi: string },
) {
  ctx.fillStyle = isi;
  ctx.font = `700 ${ukuran}px ${HURUF}`;
  ctx.fillText(teks, x, y);
}

function gambarPanel(
  ctx: CanvasRenderingContext2D,
  { level, badanCondong }: IsiLayar,
  warna: WarnaBidang,
) {
  const tegak = badanCondong === false;
  const [isi, latar] = tegak
    ? [warna.baik, warna["baik-latar"]]
    : [warna.perhatian, warna["perhatian-latar"]];
  const tulisanLain = badanCondong ? "condong" : "tidak terbaca";
  const x = KIRI_PANEL + 24;

  tulis(ctx, `Level ${level}`, { x: KIRI_PANEL, y: TINGGI_MENU + 90, ukuran: 64, isi: warna.teks });
  ctx.fillStyle = latar;
  ctx.fillRect(KIRI_PANEL, TINGGI_MENU + 140, LEBAR_PIKSEL - KIRI_PANEL - JARAK_TEPI, 120);
  tulis(ctx, "Badan", { x, y: TINGGI_MENU + 188, ukuran: 34, isi });
  tulis(ctx, tegak ? "tegak" : tulisanLain, { x, y: TINGGI_MENU + 236, ukuran: 44, isi });
}

/** Layar laptop di adegan, berisi area latihan yang sama dengan halaman latihan. */
export function buatLayarLaptop(warna: WarnaBidang) {
  const ctx = buatKanvas(LEBAR_PIKSEL, TINGGI_PIKSEL);
  const ctxBidang = buatKanvas(LEBAR_BIDANG, TINGGI_BIDANG);
  const tekstur = new CanvasTexture(ctx.canvas);
  tekstur.colorSpace = SRGBColorSpace;
  tekstur.anisotropy = 8;
  const letakBidang = [JARAK_TEPI, TINGGI_MENU + JARAK_TEPI, LEBAR_BIDANG, TINGGI_BIDANG] as const;

  const gambar = (isi: IsiLayar) => {
    ctx.fillStyle = warna.latar;
    ctx.fillRect(0, 0, LEBAR_PIKSEL, TINGGI_PIKSEL);
    ctx.fillStyle = warna.kartu;
    ctx.fillRect(0, 0, LEBAR_PIKSEL, TINGGI_MENU);
    ctx.fillStyle = warna.lembut;
    ctx.fillRect(...letakBidang);
    tulis(ctx, "RAKSA", { x: JARAK_TEPI, y: 58, ukuran: 42, isi: warna.teks });

    gambarBidang(ctxBidang, isi.pemandangan, warna, LEBAR_BIDANG);
    ctx.drawImage(ctxBidang.canvas, ...letakBidang);
    gambarPanel(ctx, isi, warna);
    tekstur.needsUpdate = true;
  };
  return { tekstur, gambar };
}
