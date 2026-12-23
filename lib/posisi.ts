/** Posisi pegangan di atas meja, dalam cm dari poros lengan. */
export type Titik = { x: number; y: number };

/** Sudut dalam derajat. Sudut sendi 2 diukur terhadap arah batang 1. */
export type SudutSendi = { sendi1: number; sendi2: number };

// BELUM DIVERIFIKASI: ukur dari alat.
export const PANJANG_BATANG_1_CM = 25;
export const PANJANG_BATANG_2_CM = 25;

const RADIAN_PER_DERAJAT = Math.PI / 180;

export function hitungPosisi(sudutSendi1: number, sudutSendi2: number): Titik {
  const arahBatang1 = sudutSendi1 * RADIAN_PER_DERAJAT;
  const arahBatang2 = (sudutSendi1 + sudutSendi2) * RADIAN_PER_DERAJAT;

  return {
    x: PANJANG_BATANG_1_CM * Math.cos(arahBatang1) + PANJANG_BATANG_2_CM * Math.cos(arahBatang2),
    y: PANJANG_BATANG_1_CM * Math.sin(arahBatang1) + PANJANG_BATANG_2_CM * Math.sin(arahBatang2),
  };
}

/**
 * Kebalikan hitungPosisi, dengan siku alat menekuk ke kiri, menjauhi lengan kanan.
 * Titik di luar jangkauan memberi lengan yang lurus ke arah titik itu.
 */
export function hitungSudutSendi({ x, y }: Titik): SudutSendi {
  const kosinusSiku =
    (x ** 2 + y ** 2 - PANJANG_BATANG_1_CM ** 2 - PANJANG_BATANG_2_CM ** 2) /
    (2 * PANJANG_BATANG_1_CM * PANJANG_BATANG_2_CM);
  const siku = Math.acos(Math.min(1, Math.max(-1, kosinusSiku)));
  const arahBatang1 =
    Math.atan2(y, x) +
    Math.atan2(
      PANJANG_BATANG_2_CM * Math.sin(siku),
      PANJANG_BATANG_1_CM + PANJANG_BATANG_2_CM * Math.cos(siku),
    );

  return { sendi1: arahBatang1 / RADIAN_PER_DERAJAT, sendi2: -siku / RADIAN_PER_DERAJAT };
}

export function hitungJarak(a: Titik, b: Titik): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
