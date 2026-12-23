import { hitungJarak, type Titik } from "./posisi";
import type { SampelGerak } from "./profil-kecepatan";

export const RADIUS_TITIK_AWAL_CM = 2.5;
const LAMA_DIAM_DI_AWAL_MS = 600;
const LAMA_BERTAHAN_DI_TARGET_MS = 300;

export type AturanPercobaan = {
  titikAwal: Titik;
  target: Titik;
  radiusTargetCm: number;
  batasWaktuMs: number;
};

type Menunggu = { tahap: "menunggu"; diAwalSejak: number | null };

type Menjangkau = {
  tahap: "menjangkau";
  mulai: number;
  diTargetSejak: number | null;
  rekaman: SampelGerak[];
};

export type PercobaanSelesai = {
  tahap: "selesai";
  berhasil: boolean;
  /** Dari target muncul sampai tangan masuk target. null jika belum sampai. */
  waktuGerakMs: number | null;
  jarakAkhirCm: number;
  rekaman: SampelGerak[];
};

export type KeadaanPercobaan = Menunggu | Menjangkau | PercobaanSelesai;

export const PERCOBAAN_BARU: KeadaanPercobaan = { tahap: "menunggu", diAwalSejak: null };

function tungguDiTitikAwal(
  keadaan: Menunggu,
  sampel: SampelGerak,
  { titikAwal }: AturanPercobaan,
): KeadaanPercobaan {
  if (hitungJarak(sampel, titikAwal) > RADIUS_TITIK_AWAL_CM) return PERCOBAAN_BARU;

  const diAwalSejak = keadaan.diAwalSejak ?? sampel.waktu;
  if (sampel.waktu - diAwalSejak < LAMA_DIAM_DI_AWAL_MS) return { tahap: "menunggu", diAwalSejak };

  return { tahap: "menjangkau", mulai: sampel.waktu, diTargetSejak: null, rekaman: [sampel] };
}

function lanjutMenjangkau(
  keadaan: Menjangkau,
  sampel: SampelGerak,
  { target, radiusTargetCm, batasWaktuMs }: AturanPercobaan,
): KeadaanPercobaan {
  const rekaman = [...keadaan.rekaman, sampel];
  const jarakAkhirCm = hitungJarak(sampel, target);
  const diTargetSejak =
    jarakAkhirCm <= radiusTargetCm ? (keadaan.diTargetSejak ?? sampel.waktu) : null;

  if (diTargetSejak !== null && sampel.waktu - diTargetSejak >= LAMA_BERTAHAN_DI_TARGET_MS) {
    const waktuGerakMs = diTargetSejak - keadaan.mulai;
    return { tahap: "selesai", berhasil: true, waktuGerakMs, jarakAkhirCm, rekaman };
  }
  if (sampel.waktu - keadaan.mulai >= batasWaktuMs) {
    return { tahap: "selesai", berhasil: false, waktuGerakMs: null, jarakAkhirCm, rekaman };
  }
  return { ...keadaan, diTargetSejak, rekaman };
}

/** Memajukan percobaan satu sampel. Waktu diambil dari sampel, bukan dari jam komputer. */
export function majukanPercobaan(
  keadaan: KeadaanPercobaan,
  sampel: SampelGerak,
  aturan: AturanPercobaan,
): KeadaanPercobaan {
  switch (keadaan.tahap) {
    case "menunggu":
      return tungguDiTitikAwal(keadaan, sampel, aturan);
    case "menjangkau":
      return lanjutMenjangkau(keadaan, sampel, aturan);
    case "selesai":
      return keadaan;
  }
}

/** 0 sampai 1: seberapa lama tangan sudah bertahan di titik awal atau di target. */
export function hitungKemajuanBertahan(keadaan: KeadaanPercobaan, waktu: number): number {
  if (keadaan.tahap === "selesai") return 0;

  const [sejak, lama] =
    keadaan.tahap === "menunggu"
      ? [keadaan.diAwalSejak, LAMA_DIAM_DI_AWAL_MS]
      : [keadaan.diTargetSejak, LAMA_BERTAHAN_DI_TARGET_MS];
  return sejak === null ? 0 : Math.min(1, (waktu - sejak) / lama);
}
