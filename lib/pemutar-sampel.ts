import type { SampelGerak } from "./profil-kecepatan";

/** Sisa antrean di atas batas ini langsung dikeluarkan, supaya kursor tidak makin terlambat. */
const TERTINGGAL_MAKS_MS = 240;

/**
 * Alat mengirim beberapa sampel sekaligus. Pemutar mengeluarkannya satu per satu
 * sesuai jarak waktu aslinya, supaya kursor tidak melompat tiap pesan datang.
 */
export function buatPemutarSampel(terimaSampel: (sampel: SampelGerak) => void) {
  const antrean: SampelGerak[] = [];
  /** Jam alat dikurangi jam peramban. */
  let selisihJam = 0;

  const putar = (sekarang: number) => {
    while (antrean.length > 0 && antrean[0].waktu <= sekarang + selisihJam) {
      terimaSampel(antrean[0]);
      antrean.shift();
    }
  };

  return {
    putar,
    tambah(sampel: SampelGerak[], sekarang: number) {
      if (antrean.length === 0) selisihJam = sampel[0].waktu - sekarang;
      antrean.push(...sampel);
      const terbaru = antrean[antrean.length - 1].waktu;
      selisihJam = Math.max(selisihJam, terbaru - sekarang - TERTINGGAL_MAKS_MS);
      putar(sekarang);
    },
    kosongkan() {
      antrean.length = 0;
    },
  };
}
