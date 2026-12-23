import { hitungSparc } from "./kemulusan";
import {
  PERCOBAAN_PER_BLOK,
  putuskanLevel,
  type HasilPercobaan,
  type KeputusanLevel,
} from "./keputusan-level";
import { hitungIndeksKompensasi } from "./kompensasi";
import { LEVEL_TERENDAH } from "./level";
import type { PercobaanSelesai } from "./percobaan";

export type Sesi = {
  level: number;
  hasilBlok: HasilPercobaan[];
  semuaHasil: HasilPercobaan[];
  /** Terisi setelah satu blok selesai, yaitu saat istirahat. */
  keputusan: KeputusanLevel | null;
};

export const SESI_BARU: Sesi = {
  level: LEVEL_TERENDAH,
  hasilBlok: [],
  semuaHasil: [],
  keputusan: null,
};

export function nilaiPercobaan(
  { berhasil, waktuGerakMs, jarakAkhirCm, rekaman }: PercobaanSelesai,
  sudutAwal: number | null,
): HasilPercobaan {
  return {
    berhasil,
    waktuGerakMs,
    jarakAkhirCm,
    sparc: hitungSparc(rekaman),
    indeksKompensasi: hitungIndeksKompensasi(rekaman, sudutAwal),
  };
}

export function catatPercobaan(sesi: Sesi, hasil: HasilPercobaan, sparcAwal: number): Sesi {
  const hasilBlok = [...sesi.hasilBlok, hasil];
  const blokSelesai = hasilBlok.length >= PERCOBAAN_PER_BLOK;

  return {
    level: sesi.level,
    hasilBlok,
    semuaHasil: [...sesi.semuaHasil, hasil],
    keputusan: blokSelesai ? putuskanLevel(sesi.level, hasilBlok, sparcAwal) : null,
  };
}

export function mulaiBlokBerikutnya(sesi: Sesi): Sesi {
  const level = sesi.keputusan?.levelBerikutnya ?? sesi.level;
  return { ...sesi, level, hasilBlok: [], keputusan: null };
}
