import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3, type Texture } from "three";
import { buatBalok, buatTabung } from "./benda";

export const TINGGI_MEJA_CM = 72;
const TEBAL_MEJA_CM = 4;
const KAKI_MEJA = [
  [-52, -1],
  [52, -1],
  [-52, -66],
  [52, -66],
] as const;

export const TINGGI_KURSI_CM = 44;
/** Cukup mundur supaya badan yang condong tidak menyentuh alat. */
export const LETAK_KURSI_CM = 33;
export const LEBAR_LAYAR_CM = 38;
export const TINGGI_LAYAR_CM = 24;
/** Letak engsel layar. */
export const LETAK_LAPTOP = new Vector3(2, TINGGI_MEJA_CM, -58);
const PUTARAN_LAPTOP_RADIAN = 0.35;
const RADIAN_LAYAR_REBAH = 0.2;

export function buatMeja(): Group {
  const meja = new Group();
  const daun = buatBalok([118, TEBAL_MEJA_CM, 78], "kayu", 1.8);
  daun.position.set(0, TINGGI_MEJA_CM - TEBAL_MEJA_CM / 2, -33);
  meja.add(daun);

  for (const [x, z] of KAKI_MEJA) {
    const tinggi = TINGGI_MEJA_CM - TEBAL_MEJA_CM;
    const kaki = buatTabung(2.6, tinggi, "kayuGelap");
    kaki.position.set(x, tinggi / 2, z);
    meja.add(kaki);
  }
  return meja;
}

function buatKursi(): Group {
  const kursi = new Group();
  const dudukan = buatBalok([44, 5, 40], "gelap", 2.4);
  dudukan.position.set(0, TINGGI_KURSI_CM - 2.5, LETAK_KURSI_CM);
  const tiang = buatTabung(3, TINGGI_KURSI_CM - 5, "logam");
  tiang.position.set(0, (TINGGI_KURSI_CM - 5) / 2, LETAK_KURSI_CM);
  const alas = buatTabung(19, 3, "gelap");
  alas.position.set(0, 1.5, LETAK_KURSI_CM);
  kursi.add(dudukan, tiang, alas);
  return kursi;
}

/** Titik asalnya di engsel layar, tepat di atas meja. */
function buatLaptop(teksturLayar: Texture): Group {
  const laptop = new Group();
  const papanKetik = buatBalok([LEBAR_LAYAR_CM + 2, 1.6, 25], "logam", 0.7);
  papanKetik.position.set(0, 0.8, 12.5);
  const tutsHuruf = buatBalok([LEBAR_LAYAR_CM - 4, 0.4, 11], "gelap", 0.2);
  tutsHuruf.position.set(0, 1.7, 8.5);

  const tutup = new Group();
  const bingkai = buatBalok([LEBAR_LAYAR_CM + 2, TINGGI_LAYAR_CM + 2.4, 1.2], "gelap", 0.5);
  bingkai.position.y = TINGGI_LAYAR_CM / 2 + 1.2;
  const layar = new Mesh(
    new PlaneGeometry(LEBAR_LAYAR_CM, TINGGI_LAYAR_CM),
    new MeshBasicMaterial({ map: teksturLayar, toneMapped: false }),
  );
  layar.position.set(0, TINGGI_LAYAR_CM / 2 + 1.2, 0.65);
  tutup.add(bingkai, layar);
  tutup.position.y = 1.2;
  tutup.rotation.x = -RADIAN_LAYAR_REBAH;

  laptop.add(papanKetik, tutsHuruf, tutup);
  laptop.position.copy(LETAK_LAPTOP);
  laptop.rotation.y = PUTARAN_LAPTOP_RADIAN;
  return laptop;
}

export function buatRuang(teksturLayar: Texture): Group {
  const ruang = new Group();
  const lantai = buatBalok([156, 7, 150], "lantai", 3.4);
  lantai.position.set(0, -3.5, -15);
  const karpet = buatTabung(60, 0.8, "karpet");
  karpet.position.set(0, 0.4, -8);
  ruang.add(lantai, karpet, buatMeja(), buatKursi(), buatLaptop(teksturLayar));
  return ruang;
}
