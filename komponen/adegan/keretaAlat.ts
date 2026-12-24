import { Group, Shape, type Mesh } from "three";
import { buatRodaBola } from "./batangAlat";
import { taruh } from "./benda";
import { buatCakram, buatDenah, buatDenahBusur, buatDenahPersegi, buatPelat } from "./pelat";

const TEBAL_KERETA_CM = 1.2;
export const RADIUS_PEGANGAN_CM = 2.1;
const DASAR_BUSA_CM = 3.6;
const TINGGI_BUSA_CM = 9.2;
/** Tinggi tengah busa pegangan dari sisi bawah kereta. */
export const TENGAH_PEGANGAN_CM = DASAR_BUSA_CM + TINGGI_BUSA_CM / 2;

/** Palung dipotong dari pipa PVC 4 inci. */
const RADIUS_PALUNG_CM = 5.7;
const DASAR_PALUNG_CM = TEBAL_KERETA_CM + 1.6;
const SUMBU_PALUNG_CM = DASAR_PALUNG_CM + RADIUS_PALUNG_CM;
const RADIUS_DALAM_PALUNG_CM = 4.8;
/** Tinggi dasar busa palung, tempat lengan bawah berbaring. */
export const DASAR_BUSA_PALUNG_CM = SUMBU_PALUNG_CM - RADIUS_DALAM_PALUNG_CM;

/** Bentuk yang digambar dari depan, lalu ditebalkan ke arah pengguna. */
function berdirikan(pelat: Mesh, y: number, z: number): Mesh {
  pelat.rotation.x = Math.PI / 2;
  return taruh(pelat, 0, y, z);
}

function buatPalung(): Mesh[] {
  const denahRusuk = new Shape();
  denahRusuk.moveTo(-5.2, 0);
  denahRusuk.lineTo(5.2, 0);
  denahRusuk.lineTo(5.2, 3.2);
  denahRusuk.lineTo(4.4, 3.4);
  denahRusuk.absarc(0, 1.6 + RADIUS_PALUNG_CM, RADIUS_PALUNG_CM, -0.75, Math.PI + 0.75, true);
  denahRusuk.lineTo(-4.4, 3.4);
  denahRusuk.lineTo(-5.2, 3.2);
  const rusuk = buatPelat(denahRusuk, 1.2, "triplek");
  const pipa = buatDenahBusur(RADIUS_PALUNG_CM, 5.3, 194, 346);
  const busa = buatDenahBusur(5.3, RADIUS_DALAM_PALUNG_CM, 195, 345);

  return [
    berdirikan(rusuk, -7.4, TEBAL_KERETA_CM),
    berdirikan(rusuk.clone(), -14.9, TEBAL_KERETA_CM),
    berdirikan(buatPelat(pipa, 10.5, "terang"), -6.5, SUMBU_PALUNG_CM),
    berdirikan(buatPelat(busa, 11.1, "busa"), -6.2, SUMBU_PALUNG_CM),
  ];
}

/**
 * Pegangan dan penyangga lengan bawah. Titik asalnya di poros pegangan, di sisi bawah papannya.
 * Palung ada di arah y negatif, jadi pada sudut nol lengan bawah lurus ke arah pengguna.
 */
export function buatKereta(tinggiDariPapan: number): Group {
  const kereta = new Group();
  kereta.name = "kereta";
  const papan = buatDenah([
    [-4.5, 4.5, 4.5],
    [-6.4, -8, 2],
    [-6.4, -17.8, 2.8],
    [6.4, -17.8, 2.8],
    [6.4, -8, 2],
    [4.5, 4.5, 4.5],
  ]);
  kereta.add(
    buatPelat(papan, TEBAL_KERETA_CM, "triplek", 0.25),
    taruh(buatCakram(3.6, 1.2, "triplek"), 0, 0, 1.2),
    taruh(buatCakram(3.6, 1.2, "triplek", 0.3), 0, 0, 2.4),
    taruh(buatCakram(RADIUS_PEGANGAN_CM, TINGGI_BUSA_CM, "busaPegangan"), 0, 0, DASAR_BUSA_CM),
    taruh(buatCakram(2.8, 1.2, "catBiru", 0.35), 0, 0, DASAR_BUSA_CM + TINGGI_BUSA_CM),
    ...buatPalung(),
  );
  for (const x of [-3.5, 3.5]) {
    const roda = new Group().add(...buatRodaBola(2));
    const balok = buatPelat(buatDenahPersegi(5.6, 2.4, 0.6), tinggiDariPapan - 2, "triplek");
    kereta.add(taruh(roda, x, -10.8, -tinggiDariPapan), taruh(balok, x, -10.8, 2 - tinggiDariPapan));
  }
  return kereta;
}
