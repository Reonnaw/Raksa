import { hitungPikselPerCm, LEBAR_BIDANG_CM, TINGGI_BIDANG_CM, ubahKePiksel } from "@/lib/bidang";
import { TITIK_AWAL_CM } from "@/lib/level";
import { RADIUS_TITIK_AWAL_CM } from "@/lib/percobaan";
import type { Titik } from "@/lib/posisi";

type Lingkaran = { pusat: Titik; radiusCm: number };

export type Pemandangan = {
  /** Digambar sebagai kipas dari titik awal. null jika belum diukur. */
  jangkauanCm: number | null;
  target: Lingkaran | null;
  /** Target sebelumnya, tetap tampil sampai target baru muncul. */
  hasil: (Lingkaran & { berhasil: boolean }) | null;
  jejak: Titik[];
  kursor: Titik | null;
  /** 0 sampai 1, lama tangan bertahan di lingkaran yang sedang dituju. */
  kemajuan: number;
};

const NAMA_WARNA = [
  "kartu",
  "lembut",
  "garis",
  "tepi",
  "teks",
  "redup",
  "aksen",
  "target",
  "target-tepi",
  "baik",
  "baik-latar",
] as const;

export type WarnaBidang = Record<(typeof NAMA_WARNA)[number], string>;

const RADIUS_KURSOR_PIKSEL = 11;
const TEBAL_JEJAK_PIKSEL = 5;
const TEBAL_KEMAJUAN_PIKSEL = 6;
const SELANG_BUSUR_CM = 10;
const LUAS_KIPAS_RADIAN = (55 * Math.PI) / 180;
const ATAS_RADIAN = -Math.PI / 2;
const HURUF_LABEL = '15px "Atkinson Hyperlegible", sans-serif';

export function bacaWarnaBidang(kanvas: HTMLCanvasElement): WarnaBidang {
  const gaya = getComputedStyle(kanvas);
  return Object.fromEntries(
    NAMA_WARNA.map((nama) => [nama, gaya.getPropertyValue(`--color-${nama}`).trim()]),
  ) as WarnaBidang;
}

/** Menyamakan ukuran gambar dengan ukuran tampil, supaya tajam di layar rapat. */
function sesuaikanUkuran(ctx: CanvasRenderingContext2D, lebar: number) {
  const { canvas } = ctx;
  const kerapatan = window.devicePixelRatio;
  const lebarGambar = Math.round(lebar * kerapatan);
  const tinggiGambar = Math.round((lebarGambar * TINGGI_BIDANG_CM) / LEBAR_BIDANG_CM);

  if (canvas.width !== lebarGambar || canvas.height !== tinggiGambar) {
    canvas.width = lebarGambar;
    canvas.height = tinggiGambar;
  }
  ctx.setTransform(kerapatan, 0, 0, kerapatan, 0, 0);
}

export function gambarBidang(
  ctx: CanvasRenderingContext2D,
  { jangkauanCm, target, hasil, jejak, kursor, kemajuan }: Pemandangan,
  warna: WarnaBidang,
) {
  const lebar = ctx.canvas.clientWidth;
  const pikselPerCm = hitungPikselPerCm(lebar);
  const titikAwal = { pusat: TITIK_AWAL_CM, radiusCm: RADIUS_TITIK_AWAL_CM };

  const gambarLingkaran = (
    { pusat, radiusCm }: Lingkaran,
    { isi, tepi, tebal }: { isi: string; tepi: string; tebal: number },
  ) => {
    const { x, y } = ubahKePiksel(pusat, lebar);
    ctx.beginPath();
    ctx.arc(x, y, radiusCm * pikselPerCm, 0, 2 * Math.PI);
    ctx.fillStyle = isi;
    ctx.fill();
    ctx.lineWidth = tebal;
    ctx.strokeStyle = tepi;
    ctx.stroke();
  };

  sesuaikanUkuran(ctx, lebar);
  ctx.clearRect(0, 0, lebar, TINGGI_BIDANG_CM * pikselPerCm);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (jangkauanCm !== null) gambarKipas(ctx, jangkauanCm, lebar, warna);
  gambarLingkaran(titikAwal, { isi: warna.kartu, tepi: warna.tepi, tebal: 3 });
  if (hasil) {
    gambarLingkaran(
      hasil,
      hasil.berhasil
        ? { isi: warna["baik-latar"], tepi: warna.baik, tebal: 3 }
        : { isi: warna.kartu, tepi: warna.tepi, tebal: 2 },
    );
  }
  if (target) {
    gambarLingkaran(target, { isi: warna.target, tepi: warna["target-tepi"], tebal: 4 });
  }
  gambarGaris(ctx, jejak, lebar, warna.tepi);
  if (hasil?.berhasil) gambarCentang(ctx, hasil, lebar, warna.baik);
  if (kemajuan > 0) gambarKemajuan(ctx, target ?? titikAwal, kemajuan, lebar, warna.teks);
  if (kursor) {
    gambarLingkaran(
      { pusat: kursor, radiusCm: RADIUS_KURSOR_PIKSEL / pikselPerCm },
      { isi: warna.aksen, tepi: warna.kartu, tebal: 3 },
    );
  }
}

/** Kipas jangkauan nyaman dengan busur ukur tiap 10 cm dari titik awal. */
function gambarKipas(
  ctx: CanvasRenderingContext2D,
  jangkauanCm: number,
  lebar: number,
  warna: WarnaBidang,
) {
  const { x, y } = ubahKePiksel(TITIK_AWAL_CM, lebar);
  const pikselPerCm = hitungPikselPerCm(lebar);
  const kiri = ATAS_RADIAN - LUAS_KIPAS_RADIAN;
  const kanan = ATAS_RADIAN + LUAS_KIPAS_RADIAN;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, jangkauanCm * pikselPerCm, kiri, kanan);
  ctx.closePath();
  ctx.fillStyle = warna.lembut;
  ctx.fill();

  ctx.font = HURUF_LABEL;
  ctx.textBaseline = "top";
  for (let jarakCm = SELANG_BUSUR_CM; jarakCm < jangkauanCm; jarakCm += SELANG_BUSUR_CM) {
    const radius = jarakCm * pikselPerCm;
    ctx.beginPath();
    ctx.arc(x, y, radius, kiri, kanan);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = warna.garis;
    ctx.stroke();
    ctx.fillStyle = warna.redup;
    ctx.fillText(
      `${jarakCm} cm`,
      x + radius * Math.cos(kanan) + 8,
      y + radius * Math.sin(kanan) - 4,
    );
  }
}

function gambarGaris(ctx: CanvasRenderingContext2D, garis: Titik[], lebar: number, warna: string) {
  ctx.beginPath();
  for (const titik of garis) {
    const { x, y } = ubahKePiksel(titik, lebar);
    ctx.lineTo(x, y);
  }
  ctx.lineWidth = TEBAL_JEJAK_PIKSEL;
  ctx.strokeStyle = warna;
  ctx.stroke();
}

function gambarCentang(
  ctx: CanvasRenderingContext2D,
  { pusat, radiusCm }: Lingkaran,
  lebar: number,
  warna: string,
) {
  const sudutCentang = [
    { x: -0.45, y: 0 },
    { x: -0.1, y: -0.35 },
    { x: 0.5, y: 0.35 },
  ].map(({ x, y }) => ({ x: pusat.x + x * radiusCm, y: pusat.y + y * radiusCm }));
  gambarGaris(ctx, sudutCentang, lebar, warna);
}

function gambarKemajuan(
  ctx: CanvasRenderingContext2D,
  { pusat, radiusCm }: Lingkaran,
  kemajuan: number,
  lebar: number,
  warna: string,
) {
  const { x, y } = ubahKePiksel(pusat, lebar);
  const radius = radiusCm * hitungPikselPerCm(lebar) + TEBAL_KEMAJUAN_PIKSEL;
  ctx.beginPath();
  ctx.arc(x, y, radius, ATAS_RADIAN, ATAS_RADIAN + 2 * Math.PI * kemajuan);
  ctx.lineWidth = TEBAL_KEMAJUAN_PIKSEL;
  ctx.strokeStyle = warna;
  ctx.stroke();
}
