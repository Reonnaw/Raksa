import { nilaiBadanTegak, nilaiKemulusan, type HasilPercobaan } from "./keputusan-level";

export type Saran = { jenis: "baik" | "perhatian"; teks: string };

/** Satu saran saja. Badan tegak didahulukan karena paling mudah diperbaiki. */
export function pilihSaran(hasil: HasilPercobaan, sparcAwal: number): Saran {
  const tegak = nilaiBadanTegak(hasil.indeksKompensasi);
  const mulus = nilaiKemulusan(hasil.sparc, sparcAwal);

  if (!hasil.berhasil) {
    return { jenis: "perhatian", teks: "Belum sampai, tidak apa-apa. Kita coba lagi." };
  }
  if (tegak === "belum") {
    return { jenis: "perhatian", teks: "Target tercapai. Coba jaga badan tetap tegak." };
  }
  if (mulus === "belum") {
    return { jenis: "perhatian", teks: "Target tercapai. Coba gerakkan lebih perlahan." };
  }
  if (tegak === "tidak-terbaca" || mulus === "tidak-terbaca") {
    return { jenis: "baik", teks: "Target tercapai. Kita lanjut." };
  }
  return { jenis: "baik", teks: "Target tercapai. Gerak halus dan badan tegak." };
}
