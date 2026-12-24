import { Group, MathUtils, Object3D, Vector3, type Mesh } from "three";
import {
  PANJANG_BATANG_1_CM,
  PANJANG_BATANG_2_CM,
  POROS_ALAT_CM,
  type SudutSendi,
  type Titik,
} from "@/lib/posisi";
import { buatBalok, buatBola, buatTabung } from "./benda";
import { TINGGI_MEJA_CM } from "./ruang";

const TINGGI_ALAS_CM = 4;
const TINGGI_BATANG_1_CM = TINGGI_ALAS_CM + 1.6;
const SELISIH_TINGGI_BATANG_CM = 2.8;
const TINGGI_BATANG_2_CM = TINGGI_BATANG_1_CM + SELISIH_TINGGI_BATANG_CM;
/** Tempat tangan menggenggam, diukur dari lantai. */
export const TINGGI_GENGGAMAN_CM = TINGGI_MEJA_CM + 17;
export const RADIUS_PEGANGAN_CM = 1.7;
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

function buatPotensiometer(): Group {
  const potensiometer = new Group();
  const badan = buatTabung(4.4, 2.6, "gelap");
  const tutup = buatTabung(3.2, 1.2, "terang");
  tutup.position.y = 1.8;
  const penanda = buatBalok([3, 0.5, 0.8], "gelap", 0.2);
  penanda.position.set(1.4, 2.5, 0);
  potensiometer.add(badan, tutup, penanda);
  return potensiometer;
}

/** Ujung kirinya di titik asal, memanjang ke sumbu x. */
function buatBatang(panjang: number): Mesh {
  const batang = buatBalok([panjang + 5, 2, 5], "logam", 0.9);
  batang.position.x = panjang / 2;
  return batang;
}

function buatPegangan(): Group {
  const pegangan = new Group();
  const roda = buatTabung(2.8, TINGGI_BATANG_2_CM, "gelap");
  roda.position.y = -TINGGI_BATANG_2_CM / 2;
  const tongkat = buatTabung(RADIUS_PEGANGAN_CM, 16, "gelap");
  tongkat.position.y = 8;
  const kepala = buatBola(2.3, "gelap");
  kepala.position.y = 16.4;
  pegangan.add(roda, tongkat, kepala);
  return pegangan;
}

export function buatAlat() {
  const alat = new Group();
  alat.position.copy(letakkanDiMeja(POROS_ALAT_CM));
  const alas = buatTabung(8, TINGGI_ALAS_CM, "gelap");
  alas.position.y = TINGGI_ALAS_CM / 2;

  const sendi1 = new Group();
  sendi1.position.y = TINGGI_BATANG_1_CM;
  const sendi2 = new Group();
  sendi2.position.set(PANJANG_BATANG_1_CM, SELISIH_TINGGI_BATANG_CM, 0);
  const ujung = buatPegangan();
  ujung.position.x = PANJANG_BATANG_2_CM;

  const potensiometer1 = buatPotensiometer();
  potensiometer1.position.y = 1.6;
  const potensiometer2 = buatPotensiometer();
  potensiometer2.position.y = 1.6;
  sendi2.add(buatBatang(PANJANG_BATANG_2_CM), potensiometer2, ujung);
  sendi1.add(buatBatang(PANJANG_BATANG_1_CM), potensiometer1, sendi2);

  // Hanya penanda, karena papannya sendiri tertutup dudukan.
  const esp32 = new Object3D();
  esp32.position.set(-6, TINGGI_ALAS_CM, 0);
  alat.add(alas, sendi1, esp32);

  const gerakkan = (sudut: SudutSendi) => {
    sendi1.rotation.y = MathUtils.degToRad(sudut.sendi1 - 90);
    sendi2.rotation.y = MathUtils.degToRad(sudut.sendi2);
  };
  return { alat, gerakkan, potensiometer1, potensiometer2, esp32 };
}
