import { MathUtils, Vector3, type Mesh } from "three";
import { TINGGI_BUSA_PALUNG_CM, TINGGI_GENGGAMAN_CM } from "./alat";
import { RADIUS_PEGANGAN_CM } from "./keretaAlat";
import { buatKulit, type TitikTulang } from "./kulit";
import { TINGGI_MEJA_CM } from "./ruang";

export type Tangan = {
  /** Sumbu z positif mengarah ke siku. */
  tangan: Mesh;
  /** Tempat lengan bawah menyambung, diukur dari titik asal tangan. */
  pergelangan: Vector3;
  /** Siku tidak turun lebih rendah dari ini, diukur dari lantai. */
  tinggiSikuMin: number;
};

export const RADIUS_LENGAN_BAWAH_CM = 3.2;
export const RADIUS_PERGELANGAN_CM = 2.4;

/** Kulit tidak persis menempel, supaya permukaannya tidak saling menembus. */
const CELAH_KULIT_CM = 0.1;
/** Lengan bawah berbaring di palung, sedikit terangkat supaya tidak menembus sisinya. */
const CELAH_PALUNG_CM = 0.6;

/**
 * Deretan tulang yang melingkari pegangan. Tiap titik berisi derajat, tinggi, jarak dari sumbu
 * pegangan, dan radius. Nol derajat ada di kanan pegangan, 90 di depannya.
 */
function lingkari(
  ...daftarTitik: [derajat: number, tinggi: number, jarak: number, radius: number][]
): TitikTulang[] {
  return daftarTitik.map(([derajat, tinggi, jarak, radius]) => {
    const arah = MathUtils.degToRad(derajat);
    return [jarak * Math.cos(arah), tinggi, -jarak * Math.sin(arah), radius];
  });
}

/** Tangan kanan yang menggenggam pegangan tegak. Sumbu pegangan ada di titik asal. */
export function buatTanganMenggenggam(): Tangan {
  const sumbuLengan = TINGGI_BUSA_PALUNG_CM + RADIUS_LENGAN_BAWAH_CM + CELAH_PALUNG_CM;
  const y = sumbuLengan - TINGGI_GENGGAMAN_CM;
  const tangan = buatKulit({
    // Pergelangan, lalu pangkal telunjuk, tengah, manis, kelingking, dan jempol.
    telapak: [
      [[0.3, y, 9.5, 2.45], [0.5, y, 6.4, 2.35]],
      [[0.7, y + 0.7, 6, 1.6], ...lingkari([10, 2.2, 3.5, 1.15])],
      [[0.9, y + 0.2, 6, 1.7], ...lingkari([14, 0.4, 3.7, 1.2])],
      [[0.8, y - 0.4, 6, 1.7], ...lingkari([10, -1.4, 3.6, 1.1])],
      [[0.6, y - 0.8, 6, 1.6], ...lingkari([2, -3, 3.3, 1])],
      [[0.1, y + 0.7, 5.8, 1.6], ...lingkari([238, 2.7, 3.9, 1.15])],
    ],
    jari: [
      lingkari([10, 2.2, 3.5, 1.1], [92, 2.2, 3.2, 0.9], [140, 2, 3, 0.8], [176, 1.9, 2.9, 0.7]),
      lingkari([14, 0.4, 3.7, 1.1], [98, 0.4, 3.3, 0.9], [148, 0.2, 3, 0.8], [188, 0.1, 2.9, 0.7]),
      lingkari([10, -1.4, 3.6, 1], [92, -1.4, 3.2, 0.9], [144, -1.5, 3, 0.8], [184, -1.6, 2.9, 0.7]),
      lingkari([2, -3, 3.3, 0.9], [78, -3, 3.1, 0.8], [126, -3.1, 3, 0.7], [162, -3.2, 2.8, 0.6]),
      lingkari([238, 2.7, 3.9, 1.1], [206, 3.3, 3.3, 0.9], [168, 3.5, 3.1, 0.8]),
    ],
    ukurHalangan: (x, _, z) => RADIUS_PEGANGAN_CM + CELAH_KULIT_CM - Math.hypot(x, z),
  });
  return { tangan, pergelangan: new Vector3(0.3, y, 7), tinggiSikuMin: sumbuLengan };
}

/** Tangan kiri yang beristirahat, telapak menghadap ke bawah. Titik asalnya di permukaan meja. */
export function buatTanganRebah(): Tangan {
  const tangan = buatKulit({
    // Urutannya sama dengan tangan kanan.
    telapak: [
      [[0, 3, 9.5, 2.45], [0, 2.6, 6.4, 2.35]],
      [[0.8, 2.5, 5.8, 1.6], [2.9, 2.4, -1.6, 1.15]],
      [[0.3, 2.6, 5.8, 1.7], [1, 2.6, -2.2, 1.2]],
      [[-0.3, 2.6, 5.8, 1.7], [-1, 2.4, -1.8, 1.15]],
      [[-0.8, 2.4, 5.8, 1.6], [-2.8, 2, -0.9, 1.05]],
      [[1, 2.2, 5.2, 1.5], [4.3, 1.6, 2, 1.15]],
    ],
    jari: [
      [[2.9, 2.4, -1.6, 1.1], [3.9, 2.2, -5.5, 1], [4.1, 1.5, -7.6, 0.9], [4.2, 0.9, -9.2, 0.8]],
      [[1, 2.6, -2.2, 1.1], [1.2, 2.5, -6.6, 1], [1.3, 1.7, -9, 0.9], [1.2, 0.9, -10.7, 0.8]],
      [[-1, 2.4, -1.8, 1.1], [-1.6, 2.3, -5.9, 1], [-1.8, 1.5, -8.2, 0.9], [-1.9, 0.9, -9.8, 0.8]],
      [[-2.8, 2, -0.9, 1], [-4.2, 1.8, -3.9, 0.9], [-4.7, 1.3, -5.6, 0.8], [-5, 0.8, -6.9, 0.7]],
      [[4.3, 1.6, 2, 1.2], [5.8, 1.3, -0.6, 1.1], [6.3, 1, -2.8, 0.9]],
    ],
    ukurHalangan: (_, y) => CELAH_KULIT_CM - y,
  });
  return {
    tangan,
    pergelangan: new Vector3(0, 2.7, 7),
    // Supaya lengan baju tidak masuk ke daun meja.
    tinggiSikuMin: TINGGI_MEJA_CM + 6.5,
  };
}
