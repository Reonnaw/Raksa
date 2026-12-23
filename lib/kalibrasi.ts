import { hitungRataRata } from "./keputusan-level";
import { TITIK_AWAL_CM } from "./level";
import { RADIUS_TITIK_AWAL_CM } from "./percobaan";
import { hitungJarak } from "./posisi";
import type { SampelGerak } from "./profil-kecepatan";

const LAMA_REKAM_DUDUK_MS = 1500;
const JANGKAUAN_MIN_CM = 8;
/** Supaya target terjauh tetap berada di dalam bidang yang tampil. BELUM DIVERIFIKASI. */
export const JANGKAUAN_MAKS_CM = 35;

type RekamDuduk = { tahap: "duduk"; rekaman: SampelGerak[] };

type RekamJangkauan = {
  tahap: "jangkauan";
  sudutAwal: number | null;
  terjauhCm: number;
  terlaluPendek: boolean;
};

type KalibrasiSelesai = { tahap: "selesai"; sudutAwal: number | null; jangkauanCm: number };

export type KeadaanKalibrasi = RekamDuduk | RekamJangkauan | KalibrasiSelesai;

export const KALIBRASI_BARU: KeadaanKalibrasi = { tahap: "duduk", rekaman: [] };

function rekamDuduk(keadaan: RekamDuduk, sampel: SampelGerak, diTitikAwal: boolean) {
  if (!diTitikAwal) return KALIBRASI_BARU;

  const rekaman = [...keadaan.rekaman, sampel];
  if (sampel.waktu - rekaman[0].waktu < LAMA_REKAM_DUDUK_MS) return { ...keadaan, rekaman };

  const sudutTerbaca = rekaman
    .map(({ sudutBadan }) => sudutBadan)
    .filter((sudut) => sudut !== null);
  return {
    tahap: "jangkauan" as const,
    sudutAwal: hitungRataRata(sudutTerbaca),
    terjauhCm: 0,
    terlaluPendek: false,
  };
}

/** Jangkauan dicatat setelah tangan kembali, supaya pengguna tidak perlu menekan tombol. */
function rekamJangkauan(
  keadaan: RekamJangkauan,
  jarakCm: number,
  diTitikAwal: boolean,
): KeadaanKalibrasi {
  if (!diTitikAwal) return { ...keadaan, terjauhCm: Math.max(keadaan.terjauhCm, jarakCm) };
  if (keadaan.terjauhCm === 0) return keadaan;
  if (keadaan.terjauhCm < JANGKAUAN_MIN_CM) {
    return { ...keadaan, terjauhCm: 0, terlaluPendek: true };
  }
  return {
    tahap: "selesai",
    sudutAwal: keadaan.sudutAwal,
    jangkauanCm: Math.min(keadaan.terjauhCm, JANGKAUAN_MAKS_CM),
  };
}

export function majukanKalibrasi(
  keadaan: KeadaanKalibrasi,
  sampel: SampelGerak,
): KeadaanKalibrasi {
  const jarakCm = hitungJarak(sampel, TITIK_AWAL_CM);
  const diTitikAwal = jarakCm <= RADIUS_TITIK_AWAL_CM;

  switch (keadaan.tahap) {
    case "duduk":
      return rekamDuduk(keadaan, sampel, diTitikAwal);
    case "jangkauan":
      return rekamJangkauan(keadaan, jarakCm, diTitikAwal);
    case "selesai":
      return keadaan;
  }
}
