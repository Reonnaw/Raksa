import { hitungPikselPerCm, LEBAR_BIDANG_CM, TINGGI_BIDANG_CM, ubahKePiksel } from "@/lib/bidang";
import { TITIK_AWAL_CM } from "@/lib/level";
import { RADIUS_TITIK_AWAL_CM } from "@/lib/percobaan";
import type { Titik } from "@/lib/posisi";

export type Pemandangan = {
  target: { pusat: Titik; radiusCm: number } | null;
  jejak: Titik[];
  kursor: Titik | null;
};

export type WarnaBidang = Record<
  "kartu" | "lembut" | "tepi" | "redup" | "aksen" | "target" | "targetTepi",
  string
>;

const RADIUS_KURSOR_PIKSEL = 9;

export function bacaWarnaBidang(kanvas: HTMLCanvasElement): WarnaBidang {
  const gaya = getComputedStyle(kanvas);
  const baca = (nama: string) => gaya.getPropertyValue(`--color-${nama}`).trim();

  return {
    kartu: baca("kartu"),
    lembut: baca("lembut"),
    tepi: baca("tepi"),
    redup: baca("redup"),
    aksen: baca("aksen"),
    target: baca("target"),
    targetTepi: baca("target-tepi"),
  };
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

function gambarLingkaran(
  ctx: CanvasRenderingContext2D,
  pusat: Titik,
  radius: number,
  { isi, tepi, tebal }: { isi: string; tepi: string; tebal: number },
) {
  ctx.beginPath();
  ctx.arc(pusat.x, pusat.y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = isi;
  ctx.fill();
  ctx.lineWidth = tebal;
  ctx.strokeStyle = tepi;
  ctx.stroke();
}

function gambarJejak(ctx: CanvasRenderingContext2D, jejak: Titik[], lebar: number, warna: string) {
  ctx.beginPath();
  for (const titik of jejak) {
    const { x, y } = ubahKePiksel(titik, lebar);
    ctx.lineTo(x, y);
  }
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.strokeStyle = warna;
  ctx.stroke();
}

export function gambarBidang(
  ctx: CanvasRenderingContext2D,
  { target, jejak, kursor }: Pemandangan,
  warna: WarnaBidang,
) {
  const lebar = ctx.canvas.clientWidth;
  const pikselPerCm = hitungPikselPerCm(lebar);
  sesuaikanUkuran(ctx, lebar);
  ctx.clearRect(0, 0, lebar, TINGGI_BIDANG_CM * pikselPerCm);

  gambarLingkaran(ctx, ubahKePiksel(TITIK_AWAL_CM, lebar), RADIUS_TITIK_AWAL_CM * pikselPerCm, {
    isi: warna.lembut,
    tepi: warna.tepi,
    tebal: 2,
  });
  if (target) {
    gambarLingkaran(ctx, ubahKePiksel(target.pusat, lebar), target.radiusCm * pikselPerCm, {
      isi: warna.target,
      tepi: warna.targetTepi,
      tebal: 3,
    });
  }
  gambarJejak(ctx, jejak, lebar, warna.redup);
  if (kursor) {
    gambarLingkaran(ctx, ubahKePiksel(kursor, lebar), RADIUS_KURSOR_PIKSEL, {
      isi: warna.aksen,
      tepi: warna.kartu,
      tebal: 2,
    });
  }
}
