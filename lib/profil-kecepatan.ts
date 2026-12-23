import { hitungJarak, type Titik } from "./posisi";

/** Posisi dalam cm, waktu dalam milidetik, sudut badan dalam derajat. */
export type SampelGerak = Titik & {
  waktu: number;
  /** null jika IMU tidak terbaca. */
  sudutBadan: number | null;
};

export const FREKUENSI_SAMPEL_HZ = 50;
const SELANG_SAMPEL_MS = 1000 / FREKUENSI_SAMPEL_HZ;
const LEBAR_PENGHALUS_TITIK = 5;
const AMBANG_KECEPATAN_RELATIF = 0.05;
const PUNCAK_KECEPATAN_MIN_CM_PER_DETIK = 2;
const PANJANG_PROFIL_MIN_TITIK = 10;

/** Menyamakan jarak waktu antarsampel dengan interpolasi lurus. */
function seragamkan(sampel: SampelGerak[]): Titik[] {
  if (sampel.length < 2) return [];

  const awal = sampel[0].waktu;
  const lama = sampel[sampel.length - 1].waktu - awal;
  const jumlahTitik = Math.floor(lama / SELANG_SAMPEL_MS) + 1;
  let kiri = 0;

  return Array.from({ length: jumlahTitik }, (_, urutan) => {
    const waktu = awal + urutan * SELANG_SAMPEL_MS;
    while (kiri < sampel.length - 2 && sampel[kiri + 1].waktu <= waktu) kiri += 1;

    const a = sampel[kiri];
    const b = sampel[kiri + 1];
    const selang = b.waktu - a.waktu;
    const bagian = selang > 0 ? (waktu - a.waktu) / selang : 0;
    return { x: a.x + (b.x - a.x) * bagian, y: a.y + (b.y - a.y) * bagian };
  });
}

function haluskan(titik: Titik[]): Titik[] {
  const sisi = Math.floor(LEBAR_PENGHALUS_TITIK / 2);

  return titik.map((_, urutan) => {
    const jendela = titik.slice(Math.max(0, urutan - sisi), urutan + sisi + 1);
    return {
      x: jendela.reduce((jumlah, { x }) => jumlah + x, 0) / jendela.length,
      y: jendela.reduce((jumlah, { y }) => jumlah + y, 0) / jendela.length,
    };
  });
}

/** Hanya memotong awal dan akhir, supaya jeda di tengah gerak tetap terhitung. */
function buangDiamDiUjung(kecepatan: number[], ambang: number): number[] {
  const awal = kecepatan.findIndex((nilai) => nilai >= ambang);
  const akhir = kecepatan.findLastIndex((nilai) => nilai >= ambang);
  return kecepatan.slice(awal, akhir + 1);
}

/** Kecepatan dalam cm/detik pada 50 Hz, atau null jika gerak tidak cukup untuk dinilai. */
export function buatProfilKecepatan(sampel: SampelGerak[]): number[] | null {
  const posisi = haluskan(seragamkan(sampel));
  const kecepatan = posisi
    .slice(1)
    .map((titik, urutan) => hitungJarak(titik, posisi[urutan]) * FREKUENSI_SAMPEL_HZ);

  const puncak = kecepatan.reduce((terbesar, nilai) => Math.max(terbesar, nilai), 0);
  if (puncak < PUNCAK_KECEPATAN_MIN_CM_PER_DETIK) return null;

  const profil = buangDiamDiUjung(kecepatan, puncak * AMBANG_KECEPATAN_RELATIF);
  return profil.length >= PANJANG_PROFIL_MIN_TITIK ? profil : null;
}
