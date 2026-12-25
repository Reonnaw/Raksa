import type { CatatanPercobaan } from "../lib/catatan-percobaan";

export const SPARC_AWAL_CONTOH = -1.5;

/** Percobaan yang berhasil, mulus, dan tegak, kecuali bagian yang diganti. */
export function buatHasilContoh(ganti: Partial<CatatanPercobaan> = {}): CatatanPercobaan {
  return {
    berhasil: true,
    waktuGerakMs: 2000,
    jarakAkhirCm: 1,
    sparc: SPARC_AWAL_CONTOH,
    indeksKompensasi: 0,
    level: 1,
    target: { x: 0, y: 22 },
    radiusTargetCm: 3.2,
    rekaman: [
      [0, 10, 0, 0],
      [0, 21, 2000, null],
    ],
    ...ganti,
  };
}

/** Satu blok 8 percobaan dengan sejumlah percobaan berhasil. */
export function buatBlokContoh(
  jumlahBerhasil: number,
  ganti: Partial<CatatanPercobaan> = {},
): CatatanPercobaan[] {
  return Array.from({ length: 8 }, (_, urutan) =>
    buatHasilContoh({ ...ganti, berhasil: urutan < jumlahBerhasil }),
  );
}
