import type { HasilPercobaan } from "../lib/keputusan-level";

export const SPARC_AWAL_CONTOH = -1.5;

/** Percobaan yang berhasil, mulus, dan tegak, kecuali bagian yang diganti. */
export function buatHasilContoh(ganti: Partial<HasilPercobaan> = {}): HasilPercobaan {
  return {
    berhasil: true,
    waktuGerakMs: 2000,
    jarakAkhirCm: 1,
    sparc: SPARC_AWAL_CONTOH,
    indeksKompensasi: 0,
    ...ganti,
  };
}

/** Satu blok 8 percobaan dengan sejumlah percobaan berhasil. */
export function buatBlokContoh(
  jumlahBerhasil: number,
  ganti: Partial<HasilPercobaan> = {},
): HasilPercobaan[] {
  return Array.from({ length: 8 }, (_, urutan) =>
    buatHasilContoh({ ...ganti, berhasil: urutan < jumlahBerhasil }),
  );
}
