import { Group, Mesh, Vector3 } from "three";
import { buatKapsul, buatTabung } from "./benda";
import { RADIUS_LENGAN_BAWAH_CM, RADIUS_PERGELANGAN_CM, type Tangan } from "./tangan";

const PANJANG_LENGAN_ATAS_CM = 29;
/** Dari siku sampai tengah genggaman. */
const PANJANG_LENGAN_BAWAH_CM = 32;
/** Dari bahu sampai genggaman. Siku tidak pernah lurus penuh. */
export const PANJANG_LENGAN_MAKS_CM = PANJANG_LENGAN_ATAS_CM + PANJANG_LENGAN_BAWAH_CM - 0.1;
/** 1 berarti siku menggantung lurus ke bawah, 0 berarti terangkat ke samping. */
const BAGIAN_SIKU_KE_BAWAH = 0.5;
const SUMBU_TEGAK = new Vector3(0, 1, 0);

/** 1 untuk kanan, -1 untuk kiri. */
export type SisiBadan = 1 | -1;

/**
 * Mencari letak siku dari bahu, tangan, dan panjang dua ruas lengan.
 * Siku jatuh ke bawah secukupnya, lalu sisanya bergeser ke luar badan.
 */
function cariSiku(
  bahu: Vector3,
  tangan: Vector3,
  sisi: SisiBadan,
  tinggiSikuMin: number,
): Vector3 {
  const lurus = tangan.clone().sub(bahu);
  const jarak = lurus.length();
  lurus.normalize();
  const sampaiSiku =
    (PANJANG_LENGAN_ATAS_CM ** 2 - PANJANG_LENGAN_BAWAH_CM ** 2 + jarak ** 2) / (2 * jarak);
  const tekukan = Math.sqrt(Math.max(0, PANJANG_LENGAN_ATAS_CM ** 2 - sampaiSiku ** 2));
  const pusat = bahu.clone().addScaledVector(lurus, sampaiSiku);

  const keBawah = new Vector3(0, -1, 0).projectOnPlane(lurus).normalize();
  const keLuar = new Vector3().crossVectors(lurus, SUMBU_TEGAK).normalize().multiplyScalar(sisi);
  const ruangKeBawah = (pusat.y - tinggiSikuMin) / (tekukan * -keBawah.y);
  const bagianBawah = Math.min(BAGIAN_SIKU_KE_BAWAH, Math.max(0, ruangKeBawah));
  return pusat
    .addScaledVector(keBawah, tekukan * bagianBawah)
    .addScaledVector(keLuar, tekukan * Math.sqrt(1 - bagianBawah ** 2));
}

/** Meletakkan ruas supaya membentang di antara dua titik. */
export function rentangkan(ruas: Mesh, dari: Vector3, ke: Vector3) {
  ruas.position.lerpVectors(dari, ke, 0.5);
  ruas.quaternion.setFromUnitVectors(SUMBU_TEGAK, ke.clone().sub(dari).normalize());
}

export function buatLengan(nama: string, sisi: SisiBadan, bentukTangan: Tangan) {
  const { tangan, pergelangan, tinggiSikuMin } = bentukTangan;
  const lengan = new Group();
  lengan.name = nama;
  const atas = buatKapsul(5, PANJANG_LENGAN_ATAS_CM, "baju");
  const bawah = buatTabung(
    RADIUS_LENGAN_BAWAH_CM,
    PANJANG_LENGAN_BAWAH_CM - pergelangan.z,
    "kulit",
    RADIUS_PERGELANGAN_CM,
  );
  const manset = buatKapsul(4.4, 7, "baju");
  lengan.add(atas, bawah, manset, tangan);

  /** Mengembalikan arah lengan bawah dalam radian. Nol berarti lurus ke arah pengguna. */
  const jangkau = (bahuDiam: Vector3, letakTangan: Vector3): number => {
    // Bahu ikut maju saat tangan lebih jauh dari panjang lengan, supaya lengannya tidak putus.
    const bahu = bahuDiam
      .clone()
      .sub(letakTangan)
      .clampLength(0, PANJANG_LENGAN_MAKS_CM)
      .add(letakTangan);
    const siku = cariSiku(bahu, letakTangan, sisi, tinggiSikuMin);
    tangan.position.copy(letakTangan);
    tangan.rotation.y = Math.atan2(siku.x - letakTangan.x, siku.z - letakTangan.z);
    tangan.updateMatrixWorld();
    const ujungLengan = tangan.localToWorld(pergelangan.clone());
    rentangkan(atas, bahu, siku);
    rentangkan(bawah, siku, ujungLengan);
    rentangkan(manset, siku, siku.clone().lerp(ujungLengan, 0.35));
    return tangan.rotation.y;
  };
  return { lengan, jangkau };
}
