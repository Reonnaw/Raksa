import { Group, MathUtils, Object3D, Vector3 } from "three";
import {
  PANJANG_BATANG_1_CM,
  PANJANG_BATANG_2_CM,
  POROS_ALAT_CM,
  type SudutSendi,
  type Titik,
} from "@/lib/posisi";
import { buatAlas, TINGGI_PAPAN_CM } from "./alasAlat";
import { buatBatang1, buatBatang2 } from "./batangAlat";
import { taruh } from "./benda";
import { buatKereta, DASAR_BUSA_PALUNG_CM, TENGAH_PEGANGAN_CM } from "./keretaAlat";
import { TINGGI_MEJA_CM } from "./ruang";

/** Tinggi sisi bawah tiap bagian dari papan. Batang 2 lewat di bawah batang 1. */
const TINGGI_BATANG_1_CM = 3.9;
const TINGGI_BATANG_2_CM = 2.4;
const TINGGI_KERETA_CM = 4;

const PERMUKAAN_PAPAN_CM = TINGGI_MEJA_CM + TINGGI_PAPAN_CM;
/** Tempat tangan menggenggam, diukur dari lantai. */
export const TINGGI_GENGGAMAN_CM = PERMUKAAN_PAPAN_CM + TINGGI_KERETA_CM + TENGAH_PEGANGAN_CM;
/** Tempat lengan bawah berbaring, diukur dari lantai. */
export const TINGGI_BUSA_PALUNG_CM = PERMUKAAN_PAPAN_CM + TINGGI_KERETA_CM + DASAR_BUSA_PALUNG_CM;
/** Titik awal latihan ada di depan bahu kanan, bukan di depan dada. */
const GESER_KE_KANAN_CM = 21;

/** Koordinat lib memakai y menjauhi badan, sedangkan adegan memakai z negatif. */
export function letakkanDiMeja({ x, y }: Titik, tinggi = TINGGI_MEJA_CM): Vector3 {
  return new Vector3(x + GESER_KE_KANAN_CM, tinggi, -y);
}

/** Kebalikan letakkanDiMeja. */
export function bacaDariMeja({ x, z }: Vector3): Titik {
  return { x: x - GESER_KE_KANAN_CM, y: -z };
}

/**
 * Bentuk dan ukurannya mengikuti desain "Lengan latihan RAKSA".
 * Sumbu di dalam alat juga sama dengan desainnya: x ke kanan, y menjauhi pengguna, z ke atas.
 */
export function buatAlat() {
  const alat = new Group();
  alat.position.copy(letakkanDiMeja(POROS_ALAT_CM, PERMUKAAN_PAPAN_CM));
  alat.rotation.x = -Math.PI / 2;

  const { batang: batang1, tutupPangkal, tutupSiku } = buatBatang1();
  const batang2 = buatBatang2(TINGGI_BATANG_2_CM);
  const kereta = buatKereta(TINGGI_KERETA_CM);
  batang2.add(taruh(kereta, PANJANG_BATANG_2_CM, 0, TINGGI_KERETA_CM - TINGGI_BATANG_2_CM));
  batang1.add(taruh(batang2, PANJANG_BATANG_1_CM, 0, TINGGI_BATANG_2_CM - TINGGI_BATANG_1_CM));
  // Hanya penanda, karena papannya sendiri tertutup dudukan.
  const esp32 = taruh(new Object3D(), 5.1, 3, 3.6);
  alat.add(buatAlas(), taruh(batang1, 0, 0, TINGGI_BATANG_1_CM), esp32);

  /** arahLengan dalam radian. Nol berarti lengan bawah lurus ke arah pengguna. */
  const gerakkan = ({ sendi1, sendi2 }: SudutSendi, arahLengan: number) => {
    batang1.rotation.z = MathUtils.degToRad(sendi1 - 90);
    batang2.rotation.z = MathUtils.degToRad(sendi2);
    kereta.rotation.z = arahLengan - batang1.rotation.z - batang2.rotation.z;
  };
  return { alat, gerakkan, sendi1: tutupPangkal, sendi2: tutupSiku, esp32 };
}
