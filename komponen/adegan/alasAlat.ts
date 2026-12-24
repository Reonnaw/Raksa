import { Group, MathUtils, Shape, type Mesh } from "three";
import { buatBalok, taruh } from "./benda";
import { buatCakram, buatDenah, buatDenahBusur, buatDenahPersegi, buatPelat } from "./pelat";
import { TEBAL_MEJA_CM } from "./ruang";

const TINGGI_KAKI_CM = 1;
const TEBAL_PAPAN_CM = 1.2;
/** Dari meja sampai permukaan atas papan. */
export const TINGGI_PAPAN_CM = TINGGI_KAKI_CM + TEBAL_PAPAN_CM;
const LETAK_KAKI = [
  [-31.5, 0.5],
  [31.5, 0.5],
  [-31.5, -26],
  [31.5, -26],
  [-31.5, -52.5],
  [0, -52.5],
  [31.5, -52.5],
] as const;

/** Lebar, dalam, lalu letak tengahnya. Bibir menahan roda supaya tidak keluar dari papan. */
const DAFTAR_BIBIR = [
  [60.2, 1.5, 0, -55.25],
  [1.5, 60, -34.25, -26],
  [1.5, 60, 34.25, -26],
  [22.5, 1.5, -22.25, 3.25],
  [22.5, 1.5, 22.25, 3.25],
] as const;

function buatPapan(): Mesh[] {
  const papan = buatPelat(buatDenahPersegi(70, 60, 1.5), TEBAL_PAPAN_CM, "triplek");
  return [
    taruh(papan, 0, -26, -TEBAL_PAPAN_CM),
    ...LETAK_KAKI.map(([x, y]) =>
      taruh(buatCakram(1.25, TINGGI_KAKI_CM, "gelap"), x, y, -TINGGI_PAPAN_CM),
    ),
    ...DAFTAR_BIBIR.map(([lebar, dalam, x, y]) =>
      taruh(buatBalok([lebar, dalam, 1.2], "catBiru", 0.3), x, y, 0.6),
    ),
  ];
}

/** Rumah poros pangkal. ESP32 ada di dalamnya, di balik tutup belakang. */
function buatDudukan(): Group {
  const dudukan = new Group();
  dudukan.name = "dudukan";
  // Cakram yang dipotong lurus di belakang, tempat tutupnya menempel.
  const [kiri, kanan] = [MathUtils.degToRad(160), MathUtils.degToRad(380)];
  const denah = new Shape().absarc(0, 0, 10.5, kiri, kanan);
  const denahAtas = denah.clone();
  const alurStopper = buatDenahBusur(6.45, 5.55, 180, 360);
  denahAtas.holes.push(alurStopper);
  const busa = buatPelat(buatDenahBusur(13, 10.5, 180, 360), 3.6, "busa", 0.3);

  const denahTutup = buatDenahPersegi(19.6, 3.6, 0.5);
  const lubangUsb = buatDenahPersegi(1.6, 1.1, 0.2, 5.1);
  denahTutup.holes.push(lubangUsb);
  const tutupBelakang = buatPelat(denahTutup, 0.4, "catBiru", 0.05);
  tutupBelakang.rotation.x = Math.PI / 2;

  dudukan.add(
    buatPelat(denah, 2.4, "triplek"),
    taruh(buatPelat(denahAtas, 1.2, "triplek"), 0, 0, 2.4),
    busa,
    taruh(tutupBelakang, 0, 4, 1.8),
  );
  return dudukan;
}

/** Titik asalnya di sumbu ulir, tepat di atas papan. Punggungnya menghadap pengguna. */
function buatKlem(): Group {
  const klem = new Group();
  const rangka = buatPelat(
    buatDenah([
      [1, 0, 0.2],
      [1, 1.4, 0.4],
      [0.2, 1.8, 0.4],
      [-4.9, 1.8, 1.2],
      [-4.9, -9.3, 1.2],
      [1.2, -9.3, 0.3],
      [1.2, -7.5, 0.3],
      [-3.5, -7.5, 0.8],
      [-3.5, 0, 0.8],
    ]),
    2.2,
    "catBiru",
    0.2,
  );
  // Gambar penampangnya dari samping, jadi x menjadi y dan y menjadi z.
  rangka.rotation.set(Math.PI / 2, Math.PI / 2, 0);

  const bawahMeja = -TINGGI_PAPAN_CM - TEBAL_MEJA_CM;
  const gagang = buatCakram(0.3, 6.4, "catBiru", 0.05);
  gagang.rotation.y = Math.PI / 2;
  klem.add(
    taruh(rangka, -1.1, 0, 0),
    taruh(buatCakram(1.2, 2.4, "catBiru"), 0, 0, -9.8),
    taruh(buatCakram(0.5, 8.6, "catBiru"), 0, 0, bawahMeja - 8.8),
    taruh(buatCakram(1.1, 0.6, "catBiru"), 0, 0, bawahMeja - 0.6),
    taruh(gagang, -3.2, 0, bawahMeja - 8),
  );
  return klem;
}

/** Bagian alat yang diam di meja. Titik asalnya di poros pangkal, di permukaan atas papan. */
export function buatAlas(): Group {
  const alas = new Group();
  alas.add(
    ...buatPapan(),
    buatDudukan(),
    taruh(buatKlem(), -31.8, -53, 0),
    taruh(buatKlem(), 31.8, -53, 0),
  );
  return alas;
}
