import { hitungPosisi } from "./posisi";
import type { SampelGerak } from "./profil-kecepatan";

/** Alat menyebut -90 untuk batang 1 yang lurus ke pengguna, sedangkan hitungPosisi menyebutnya 0. */
const SELISIH_SENDI_1_DERAJAT = 90;

const terbaca = (nilai: unknown): nilai is number => Number.isFinite(nilai);

function ubahKeSampel(isi: unknown): SampelGerak | null {
  if (typeof isi !== "object" || isi === null) return null;

  const { joint_1, joint_2, trunk_angle, timestamp } = isi as Record<string, unknown>;
  if (!terbaca(joint_1) || !terbaca(joint_2) || !terbaca(timestamp)) return null;
  return {
    ...hitungPosisi(joint_1 + SELISIH_SENDI_1_DERAJAT, joint_2),
    waktu: timestamp,
    sudutBadan: terbaca(trunk_angle) ? trunk_angle : null,
  };
}

/** Satu pesan berisi satu data atau beberapa data berurutan. Data yang rusak dilewati. */
export function bacaPesanAlat(teks: string): SampelGerak[] {
  try {
    const isi: unknown = JSON.parse(teks);
    return (Array.isArray(isi) ? isi : [isi]).map(ubahKeSampel).filter((sampel) => sampel !== null);
  } catch {
    return [];
  }
}
