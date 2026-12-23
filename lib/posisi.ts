/** Posisi pegangan di atas meja, dalam cm dari poros lengan. */
export type Titik = { x: number; y: number };

// BELUM DIVERIFIKASI: ukur dari alat.
export const PANJANG_BATANG_1_CM = 25;
export const PANJANG_BATANG_2_CM = 25;

const RADIAN_PER_DERAJAT = Math.PI / 180;

/** Sudut dalam derajat. Sudut sendi 2 diukur terhadap arah batang 1. */
export function hitungPosisi(sudutSendi1: number, sudutSendi2: number): Titik {
  const arahBatang1 = sudutSendi1 * RADIAN_PER_DERAJAT;
  const arahBatang2 = (sudutSendi1 + sudutSendi2) * RADIAN_PER_DERAJAT;

  return {
    x: PANJANG_BATANG_1_CM * Math.cos(arahBatang1) + PANJANG_BATANG_2_CM * Math.cos(arahBatang2),
    y: PANJANG_BATANG_1_CM * Math.sin(arahBatang1) + PANJANG_BATANG_2_CM * Math.sin(arahBatang2),
  };
}

export function hitungJarak(a: Titik, b: Titik): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
