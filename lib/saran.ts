import {
  nilaiBadanTegak,
  nilaiKemulusan,
  type HasilPercobaan,
  type KeputusanLevel,
  type SyaratLevel,
} from "./keputusan-level";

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
    return { jenis: "perhatian", teks: "Target tercapai. Coba gerakkan lebih halus." };
  }
  if (tegak === "tidak-terbaca" || mulus === "tidak-terbaca") {
    return { jenis: "baik", teks: "Target tercapai. Kita lanjut." };
  }
  return { jenis: "baik", teks: "Target tercapai. Gerak halus dan badan tegak." };
}

function jelaskanLevelDitahan({ mulus, tegak }: SyaratLevel): string {
  if (tegak === "belum" && mulus === "belum") {
    return "Kita ulangi di level yang sama sambil menjaga badan tegak dan gerak halus.";
  }
  if (tegak === "belum") return "Kita ulangi di level yang sama sambil menjaga badan tegak.";
  if (mulus === "belum") return "Kita ulangi di level yang sama dengan gerak lebih halus.";
  return "Sebagian gerak tidak terbaca. Kita ulangi di level yang sama.";
}

export function tulisJudulKeputusan(level: number, { levelBerikutnya }: KeputusanLevel): string {
  if (levelBerikutnya > level) return `Naik ke level ${levelBerikutnya}`;
  if (levelBerikutnya < level) return `Turun ke level ${levelBerikutnya}`;
  return `Tetap di level ${level}`;
}

export function jelaskanKeputusan(level: number, keputusan: KeputusanLevel): string {
  const { arah, levelBerikutnya, syarat } = keputusan;
  const levelBerubah = levelBerikutnya !== level;

  switch (arah) {
    case "naik":
      return levelBerubah
        ? "Semua syarat terpenuhi. Target berikutnya sedikit lebih kecil."
        : "Semua syarat terpenuhi. Kamu sudah di level tertinggi.";
    case "tahan":
      return `Target tercapai. ${jelaskanLevelDitahan(syarat)}`;
    case "turun":
      return levelBerubah
        ? "Tidak apa-apa. Target berikutnya kita buat lebih besar."
        : "Tidak apa-apa. Kita ulangi dengan santai.";
  }
}

export function pilihPetunjukGerak(targetTampil: boolean): string {
  return targetTampil
    ? "Gerakkan perlahan ke lingkaran target."
    : "Kembali ke lingkaran bawah, lalu diam sebentar.";
}
