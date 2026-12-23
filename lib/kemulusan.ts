import { buatProfilKecepatan, FREKUENSI_SAMPEL_HZ, type SampelGerak } from "./profil-kecepatan";

const TINGKAT_ZERO_PADDING = 4;
const BATAS_FREKUENSI_HZ = 10;
const AMBANG_AMPLITUDO = 0.05;

/** Besar spektrum dari 0 Hz sampai batas frekuensi, dibagi nilai terbesarnya. */
function hitungSpektrum(profil: number[]): number[] {
  const panjangFft = 2 ** (Math.ceil(Math.log2(profil.length)) + TINGKAT_ZERO_PADDING);
  const jumlahFrekuensi =
    Math.floor((BATAS_FREKUENSI_HZ * panjangFft) / FREKUENSI_SAMPEL_HZ) + 1;

  const besar = Array.from({ length: jumlahFrekuensi }, (_, urutan) => {
    const langkahSudut = (2 * Math.PI * urutan) / panjangFft;
    let nyata = 0;
    let imajiner = 0;
    profil.forEach((kecepatan, waktu) => {
      nyata += kecepatan * Math.cos(langkahSudut * waktu);
      imajiner -= kecepatan * Math.sin(langkahSudut * waktu);
    });
    return Math.hypot(nyata, imajiner);
  });

  const terbesar = Math.max(...besar);
  return besar.map((nilai) => nilai / terbesar);
}

/**
 * SPARC menurut Balasubramanian dkk. (2015): panjang busur spektrum kecepatan.
 * Hasil negatif dan makin dekat nol makin mulus. null jika gerak tidak cukup untuk dinilai.
 */
export function hitungSparc(sampel: SampelGerak[]): number | null {
  const profil = buatProfilKecepatan(sampel);
  if (profil === null) return null;

  const spektrum = hitungSpektrum(profil);
  const akhir = spektrum.findLastIndex((nilai) => nilai >= AMBANG_AMPLITUDO);
  const terpilih = spektrum.slice(0, akhir + 1);

  return -terpilih
    .slice(1)
    .reduce((busur, nilai, urutan) => busur + Math.hypot(1 / akhir, nilai - terpilih[urutan]), 0);
}
