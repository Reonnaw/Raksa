import { BufferAttribute, BufferGeometry, MathUtils, type Mesh } from "three";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";
import { ambilBahan, buatBenda } from "./benda";

/** Satu titik rangka beserta tebal daging di sekelilingnya. */
export type TitikTulang = [x: number, y: number, z: number, radius: number];

export type Rangka = {
  /** Deretan tulang yang dagingnya menyatu jadi satu telapak. */
  telapak: TitikTulang[][];
  /** Tiap jari hanya menyatu dengan telapak, tidak dengan jari di sebelahnya. */
  jari: TitikTulang[][];
  /** Positif di tempat yang sudah diisi benda lain, misalnya meja atau pegangan. */
  ukurHalangan: (x: number, y: number, z: number) => number;
};

/** Semakin besar, semakin landai lekuk di antara dua bagian. */
const BAURAN_TELAPAK_CM = 1.1;
const BAURAN_JARI_CM = 0.7;
const BAURAN_HALANGAN_CM = 0.5;
/** Semakin kecil, semakin halus kulitnya, tetapi semakin lama dibuat. */
const LEBAR_SEL_CM = 0.4;
const SEGITIGA_MAKS = 20000;
/** Ruang kosong di sekeliling kulit, supaya permukaannya tidak terpotong tepi kisi. */
const TEPI_CM = 1;

/** Nilai terkecil dari dua jarak, dengan pertemuan yang dihaluskan. */
function baurkan(a: number, b: number, bauran: number): number {
  const tumpang = Math.max(0, bauran - Math.abs(a - b)) / bauran;
  return Math.min(a, b) - (tumpang * tumpang * bauran) / 4;
}

/** Jarak ke permukaan daging di sekeliling deretan tulang. Negatif berarti di dalam. */
function ukurKeTulang(x: number, y: number, z: number, tulang: TitikTulang[]): number {
  let terdekat = Infinity;
  for (let urutan = 1; urutan < tulang.length; urutan += 1) {
    // Diambil per nomor, karena membongkar larik di sini membuat adegan terasa lambat dibuka.
    const a = tulang[urutan - 1];
    const b = tulang[urutan];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dz = b[2] - a[2];
    const px = x - a[0];
    const py = y - a[1];
    const pz = z - a[2];
    const bagian = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz);
    const t = Math.min(1, Math.max(0, bagian));
    const keSumbu = Math.sqrt((px - t * dx) ** 2 + (py - t * dy) ** 2 + (pz - t * dz) ** 2);
    terdekat = Math.min(terdekat, keSumbu - MathUtils.lerp(a[3], b[3], t));
  }
  return terdekat;
}

function ukurKeKulit(x: number, y: number, z: number, rangka: Rangka): number {
  let telapak = Infinity;
  for (const tulang of rangka.telapak) {
    telapak = baurkan(telapak, ukurKeTulang(x, y, z, tulang), BAURAN_TELAPAK_CM);
  }
  let terdekat = telapak;
  for (const tulang of rangka.jari) {
    const jari = baurkan(telapak, ukurKeTulang(x, y, z, tulang), BAURAN_JARI_CM);
    terdekat = Math.min(terdekat, jari);
  }
  // Nilai terbesar, supaya kulit berhenti di permukaan benda yang disentuhnya.
  return -baurkan(-terdekat, -rangka.ukurHalangan(x, y, z), BAURAN_HALANGAN_CM);
}

/** Kulit halus yang membungkus rangka, supaya jari dan telapak menyatu seperti tangan asli. */
export function buatKulit(rangka: Rangka): Mesh {
  const daftarTitik = [...rangka.telapak, ...rangka.jari].flat();
  const daftarSumbu = [0, 1, 2].map((sumbu) => {
    const min = Math.min(...daftarTitik.map((titik) => titik[sumbu] - titik[3]));
    const maks = Math.max(...daftarTitik.map((titik) => titik[sumbu] + titik[3]));
    return { pusat: (min + maks) / 2, panjang: maks - min + 2 * TEPI_CM };
  });
  const sisi = Math.max(...daftarSumbu.map(({ panjang }) => panjang));
  const jumlahSel = Math.ceil(sisi / LEBAR_SEL_CM);
  const setengahSisi = (jumlahSel * LEBAR_SEL_CM) / 2;
  const [awalX, awalY, awalZ] = daftarSumbu.map(({ pusat }) => pusat - setengahSisi);

  const kisi = new MarchingCubes(jumlahSel, ambilBahan("kulit"), false, false, SEGITIGA_MAKS);
  kisi.isolation = 0;
  for (let k = 0; k < jumlahSel; k += 1) {
    for (let j = 0; j < jumlahSel; j += 1) {
      for (let i = 0; i < jumlahSel; ) {
        const jarak = ukurKeKulit(
          awalX + i * LEBAR_SEL_CM,
          awalY + j * LEBAR_SEL_CM,
          awalZ + k * LEBAR_SEL_CM,
          rangka,
        );
        // Permukaan terdekat masih sejauh ini, jadi sel sebelum itu cukup diisi nilai yang sama.
        const lompat = Math.max(1, Math.floor(Math.abs(jarak) / LEBAR_SEL_CM) - 1);
        const sampai = Math.min(jumlahSel, i + lompat);
        for (; i < sampai; i += 1) kisi.setCell(i, j, k, -jarak);
      }
    }
  }
  kisi.update();

  const urutan = [...kisi.indexArray.subarray(0, kisi.geometry.drawRange.count)];
  const panjang = 3 * (1 + urutan.reduce((terbesar, nomor) => Math.max(terbesar, nomor), 0));
  const bentuk = new BufferGeometry();
  bentuk.setIndex(urutan);
  bentuk.setAttribute("position", new BufferAttribute(kisi.positionArray.slice(0, panjang), 3));
  bentuk.setAttribute("normal", new BufferAttribute(kisi.normalArray.slice(0, panjang), 3));
  bentuk
    .scale(setengahSisi, setengahSisi, setengahSisi)
    .translate(awalX + setengahSisi, awalY + setengahSisi, awalZ + setengahSisi);
  return buatBenda(bentuk, "kulit");
}
