import { Group, Mesh, Vector3 } from "three";
import { buatKapsul } from "./benda";
import type { Tangan } from "./tangan";

const PANJANG_LENGAN_ATAS_CM = 32;
/** Dari siku sampai tengah genggaman. */
const PANJANG_LENGAN_BAWAH_CM = 32;
const SUMBU_KAPSUL = new Vector3(0, 1, 0);

/** Mencari letak siku dari bahu, tangan, dan panjang dua ruas lengan. */
function cariSiku(bahu: Vector3, tangan: Vector3, arahSiku: Vector3): Vector3 {
  const lurus = tangan.clone().sub(bahu);
  const jarak = Math.min(lurus.length(), PANJANG_LENGAN_ATAS_CM + PANJANG_LENGAN_BAWAH_CM - 0.1);
  lurus.normalize();
  const sampaiSiku =
    (PANJANG_LENGAN_ATAS_CM ** 2 - PANJANG_LENGAN_BAWAH_CM ** 2 + jarak ** 2) / (2 * jarak);
  const tekukan = Math.sqrt(Math.max(0, PANJANG_LENGAN_ATAS_CM ** 2 - sampaiSiku ** 2));
  const keluar = arahSiku.clone().projectOnPlane(lurus).normalize();

  return bahu.clone().addScaledVector(lurus, sampaiSiku).addScaledVector(keluar, tekukan);
}

/** Meletakkan kapsul supaya membentang di antara dua titik. */
export function rentangkan(ruas: Mesh, dari: Vector3, ke: Vector3) {
  ruas.position.lerpVectors(dari, ke, 0.5);
  ruas.quaternion.setFromUnitVectors(SUMBU_KAPSUL, ke.clone().sub(dari).normalize());
}

export function buatLengan(arahSiku: Vector3, { tangan, pergelangan }: Tangan) {
  const lengan = new Group();
  const atas = buatKapsul(5, PANJANG_LENGAN_ATAS_CM, "baju");
  const bawah = buatKapsul(3.2, PANJANG_LENGAN_BAWAH_CM - pergelangan.z, "kulit");
  const manset = buatKapsul(4.4, 7, "baju");
  lengan.add(atas, bawah, manset, tangan);

  const jangkau = (bahu: Vector3, letakTangan: Vector3) => {
    const siku = cariSiku(bahu, letakTangan, arahSiku);
    tangan.position.copy(letakTangan);
    tangan.rotation.y = Math.atan2(siku.x - letakTangan.x, siku.z - letakTangan.z);
    tangan.updateMatrixWorld();
    const ujungLengan = tangan.localToWorld(pergelangan.clone());
    rentangkan(atas, bahu, siku);
    rentangkan(bawah, siku, ujungLengan);
    rentangkan(manset, siku, siku.clone().lerp(ujungLengan, 0.35));
  };
  return { lengan, jangkau };
}
