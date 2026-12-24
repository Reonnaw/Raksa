import { hitungRataRata } from "./keputusan-level";
import { TITIK_AWAL_CM } from "./level";
import type { Pengaturan } from "./pengaturan";
import { RADIUS_TITIK_AWAL_CM } from "./percobaan";
import { hitungJarak } from "./posisi";
import type { SampelGerak } from "./profil-kecepatan";

export const JUMLAH_GERAK_AWAL = 3;
const LAMA_REKAM_DUDUK_MS = 1500;
const JANGKAUAN_MIN_CM = 8;
/** Supaya target terjauh tetap berada di dalam bidang yang tampil. BELUM DIVERIFIKASI. */
export const JANGKAUAN_MAKS_CM = 35;

export type Kalibrasi = {
  /** Derajat. null jika IMU tidak terbaca. */
  sudutAwal: number | null;
  jangkauanCm: number;
  /** Nilai tengah SPARC dari gerak percobaan. */
  sparcAwal: number;
};

/** Jangkauan dan kehalusan mouse tidak berlaku untuk alat, begitu juga milik peserta lain. */
export function pilihKunciKalibrasi({ sumber, peserta }: Pengaturan): string {
  return `raksa.kalibrasi.${sumber}.${peserta}`;
}

type RekamDuduk = { tahap: "duduk"; rekaman: SampelGerak[] };

type RekamJangkauan = {
  tahap: "jangkauan";
  sudutAwal: number | null;
  terjauhCm: number;
  terlaluPendek: boolean;
};

type RekamGerakAwal = {
  tahap: "gerak";
  sudutAwal: number | null;
  jangkauanCm: number;
  daftarSparc: number[];
};

type KalibrasiSelesai = { tahap: "selesai"; kalibrasi: Kalibrasi };

export type KeadaanKalibrasi = RekamDuduk | RekamJangkauan | RekamGerakAwal | KalibrasiSelesai;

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
    tahap: "gerak",
    sudutAwal: keadaan.sudutAwal,
    jangkauanCm: Math.min(keadaan.terjauhCm, JANGKAUAN_MAKS_CM),
    daftarSparc: [],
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
    case "gerak":
    case "selesai":
      return keadaan;
  }
}

/** sparc null berarti gerak belum bisa dinilai, jadi gerak yang sama diulang. */
export function catatGerakAwal(
  { sudutAwal, jangkauanCm, daftarSparc }: RekamGerakAwal,
  sparc: number | null,
): KeadaanKalibrasi {
  const terkumpul = sparc === null ? daftarSparc : [...daftarSparc, sparc];
  if (terkumpul.length < JUMLAH_GERAK_AWAL) {
    return { tahap: "gerak", sudutAwal, jangkauanCm, daftarSparc: terkumpul };
  }

  const sparcAwal = terkumpul.toSorted((a, b) => a - b)[Math.floor(JUMLAH_GERAK_AWAL / 2)];
  return { tahap: "selesai", kalibrasi: { sudutAwal, jangkauanCm, sparcAwal } };
}

export function sesuaiKalibrasi(isi: unknown): isi is Kalibrasi {
  if (typeof isi !== "object" || isi === null) return false;

  const { sudutAwal, jangkauanCm, sparcAwal } = isi as Record<keyof Kalibrasi, unknown>;
  return (
    (sudutAwal === null || typeof sudutAwal === "number") &&
    typeof jangkauanCm === "number" &&
    jangkauanCm >= JANGKAUAN_MIN_CM &&
    jangkauanCm <= JANGKAUAN_MAKS_CM &&
    typeof sparcAwal === "number" &&
    sparcAwal < 0
  );
}

/** 0 sampai 1: bagian rekaman duduk yang sudah terkumpul. */
export function hitungKemajuanDuduk(keadaan: KeadaanKalibrasi): number {
  if (keadaan.tahap !== "duduk" || keadaan.rekaman.length === 0) return 0;

  const [pertama] = keadaan.rekaman;
  const terakhir = keadaan.rekaman[keadaan.rekaman.length - 1];
  return Math.min(1, (terakhir.waktu - pertama.waktu) / LAMA_REKAM_DUDUK_MS);
}
