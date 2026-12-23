import type { Titik } from "./posisi";

// BELUM DIVERIFIKASI: sesuaikan dengan ukuran meja dan jangkauan alat.
/** Bagian meja yang tampil di layar. y bertambah menjauhi badan. */
const X_MIN_CM = -30;
const X_MAKS_CM = 30;
const Y_MIN_CM = 0;
const Y_MAKS_CM = 45;

export const LEBAR_BIDANG_CM = X_MAKS_CM - X_MIN_CM;
export const TINGGI_BIDANG_CM = Y_MAKS_CM - Y_MIN_CM;

export function hitungPikselPerCm(lebarPiksel: number): number {
  return lebarPiksel / LEBAR_BIDANG_CM;
}

export function ubahKePiksel(titik: Titik, lebarPiksel: number): Titik {
  const pikselPerCm = hitungPikselPerCm(lebarPiksel);
  return { x: (titik.x - X_MIN_CM) * pikselPerCm, y: (Y_MAKS_CM - titik.y) * pikselPerCm };
}

/** Titik di luar layar ditarik ke tepi bidang. */
export function ubahKeCm(piksel: Titik, lebarPiksel: number): Titik {
  const pikselPerCm = hitungPikselPerCm(lebarPiksel);
  const x = X_MIN_CM + piksel.x / pikselPerCm;
  const y = Y_MAKS_CM - piksel.y / pikselPerCm;
  return {
    x: Math.min(X_MAKS_CM, Math.max(X_MIN_CM, x)),
    y: Math.min(Y_MAKS_CM, Math.max(Y_MIN_CM, y)),
  };
}

/** Setengah lebar kipas jangkauan, diukur dari arah lurus ke depan. */
export const LUAS_KIPAS_RADIAN = (55 * Math.PI) / 180;

/** Titik di luar kipas ditarik ke tepi kipas yang terdekat arahnya. */
export function tarikKeKipas(titik: Titik, pusat: Titik, jangkauanCm: number): Titik {
  const arah = Math.atan2(titik.x - pusat.x, titik.y - pusat.y);
  const arahDalamKipas = Math.min(LUAS_KIPAS_RADIAN, Math.max(-LUAS_KIPAS_RADIAN, arah));
  const jarak = Math.min(jangkauanCm, Math.hypot(titik.x - pusat.x, titik.y - pusat.y));

  return {
    x: pusat.x + jarak * Math.sin(arahDalamKipas),
    y: pusat.y + jarak * Math.cos(arahDalamKipas),
  };
}
