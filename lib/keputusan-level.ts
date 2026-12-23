import { LEVEL_TERENDAH, LEVEL_TERTINGGI } from "./level";

export const PERCOBAAN_PER_BLOK = 8;

// BELUM DIVERIFIKASI: semua ambang di bawah ini rancangan awal tim.
const BAGIAN_BERHASIL_MIN = 0.725;
const BATAS_MEMBURUK_SPARC = 0.3;
const INDEKS_KOMPENSASI_MAKS = 0.25;
/** Setara 6 dari 8 percobaan. */
const BAGIAN_TERBACA_MIN = 0.75;

export type HasilPercobaan = {
  berhasil: boolean;
  waktuGerakMs: number | null;
  jarakAkhirCm: number;
  /** null jika gerak tidak cukup untuk dinilai. */
  sparc: number | null;
  /** null jika sudut badan tidak terbaca. */
  indeksKompensasi: number | null;
};

export type StatusSyarat = "terpenuhi" | "belum" | "tidak-terbaca";

export type SyaratLevel = {
  berhasil: StatusSyarat;
  mulus: StatusSyarat;
  tegak: StatusSyarat;
};

export type KeputusanLevel = {
  arah: "naik" | "tahan" | "turun";
  levelBerikutnya: number;
  syarat: SyaratLevel;
};

export function hitungRataRata(nilai: number[]): number | null {
  if (nilai.length === 0) return null;
  return nilai.reduce((jumlah, satuan) => jumlah + satuan, 0) / nilai.length;
}

export function nilaiKemulusan(sparc: number | null, sparcAwal: number): StatusSyarat {
  if (sparc === null) return "tidak-terbaca";
  const batas = Math.abs(sparcAwal) * (1 + BATAS_MEMBURUK_SPARC);
  return Math.abs(sparc) <= batas ? "terpenuhi" : "belum";
}

export function nilaiBadanTegak(indeksKompensasi: number | null): StatusSyarat {
  if (indeksKompensasi === null) return "tidak-terbaca";
  return indeksKompensasi <= INDEKS_KOMPENSASI_MAKS ? "terpenuhi" : "belum";
}

/** null jika terlalu banyak percobaan yang tidak terbaca. */
function rataRataTerbaca(nilai: (number | null)[]): number | null {
  const terbaca = nilai.filter((satuan) => satuan !== null);
  return terbaca.length >= nilai.length * BAGIAN_TERBACA_MIN ? hitungRataRata(terbaca) : null;
}

export function periksaSyarat(hasil: HasilPercobaan[], sparcAwal: number): SyaratLevel {
  const bagianBerhasil = hasil.filter(({ berhasil }) => berhasil).length / hasil.length;

  return {
    berhasil: bagianBerhasil > BAGIAN_BERHASIL_MIN ? "terpenuhi" : "belum",
    mulus: nilaiKemulusan(rataRataTerbaca(hasil.map(({ sparc }) => sparc)), sparcAwal),
    tegak: nilaiBadanTegak(
      rataRataTerbaca(hasil.map(({ indeksKompensasi }) => indeksKompensasi)),
    ),
  };
}

/** Dipanggil setelah satu blok percobaan selesai. */
export function putuskanLevel(
  level: number,
  hasil: HasilPercobaan[],
  sparcAwal: number,
): KeputusanLevel {
  const syarat = periksaSyarat(hasil, sparcAwal);

  if (syarat.berhasil !== "terpenuhi") {
    return { arah: "turun", levelBerikutnya: Math.max(LEVEL_TERENDAH, level - 1), syarat };
  }
  if (syarat.mulus !== "terpenuhi" || syarat.tegak !== "terpenuhi") {
    return { arah: "tahan", levelBerikutnya: level, syarat };
  }
  return { arah: "naik", levelBerikutnya: Math.min(LEVEL_TERTINGGI, level + 1), syarat };
}
