import type { SampelGerak } from "./profil-kecepatan";

export const BATAS_CONDONG_DERAJAT = 12;

/**
 * Bagian sampel (0 sampai 1) saat badan menyimpang dari sudut duduk awal.
 * null jika sudut badan tidak pernah terbaca.
 */
export function hitungIndeksKompensasi(
  sampel: SampelGerak[],
  sudutAwal: number | null,
): number | null {
  if (sudutAwal === null) return null;

  const sudutTerbaca = sampel
    .map(({ sudutBadan }) => sudutBadan)
    .filter((sudut) => sudut !== null);
  if (sudutTerbaca.length === 0) return null;

  const jumlahCondong = sudutTerbaca.filter(
    (sudut) => Math.abs(sudut - sudutAwal) > BATAS_CONDONG_DERAJAT,
  ).length;
  return jumlahCondong / sudutTerbaca.length;
}
