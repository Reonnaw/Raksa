import type { SampelGerak } from "../lib/profil-kecepatan";

type PilihanGerak = {
  jarakCm: number;
  lamaMs: number;
  diamSebelumMs?: number;
  selangMs?: number;
  getaranCm?: number;
};

const FREKUENSI_GETARAN_HZ = 4;

/** Gerak minimum-jerk lurus ke depan, bisa ditambah getaran. */
export function buatGerakContoh({
  jarakCm,
  lamaMs,
  diamSebelumMs = 0,
  selangMs = 20,
  getaranCm = 0,
}: PilihanGerak): SampelGerak[] {
  const jumlah = Math.round((diamSebelumMs + lamaMs) / selangMs) + 1;

  return Array.from({ length: jumlah }, (_, urutan) => {
    const waktu = urutan * selangMs;
    const s = Math.max(0, (waktu - diamSebelumMs) / lamaMs);
    const getaran = getaranCm * Math.sin((2 * Math.PI * FREKUENSI_GETARAN_HZ * waktu) / 1000);
    return {
      waktu,
      x: 0,
      y: jarakCm * (10 * s ** 3 - 15 * s ** 4 + 6 * s ** 5) + getaran,
      sudutBadan: 0,
    };
  });
}
