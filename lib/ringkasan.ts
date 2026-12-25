import { hitungRataRata, type HasilPercobaan } from "./keputusan-level";
import { sesuaiSumber, type Sumber } from "./pengaturan";

export function pilihKunciRingkasan(peserta: string): string {
  return `raksa.ringkasan-terakhir.${peserta}`;
}

export type Ringkasan = {
  /** Tanggal ISO. */
  selesaiPada: string;
  sumber: Sumber;
  /** Level blok terakhir yang dijalani. */
  level: number;
  jumlahPercobaan: number;
  jumlahBerhasil: number;
  jarakAkhirCm: number;
  /** Rata-rata percobaan yang berhasil. null jika belum ada. */
  waktuGerakMs: number | null;
  /** Simpangan baku waktu gerak. null jika kurang dari dua percobaan berhasil. */
  variasiWaktuMs: number | null;
  sparc: number | null;
  /** Rata-rata indeks kompensasi, 0 sampai 1. */
  indeksKompensasi: number | null;
};

const buangNull = (nilai: (number | null)[]) => nilai.filter((satuan) => satuan !== null);

function hitungSimpanganBaku(nilai: number[]): number | null {
  const rataRata = hitungRataRata(nilai);
  if (rataRata === null || nilai.length < 2) return null;

  const jumlahKuadrat = nilai.reduce((jumlah, satuan) => jumlah + (satuan - rataRata) ** 2, 0);
  return Math.sqrt(jumlahKuadrat / (nilai.length - 1));
}

/** null jika belum ada percobaan yang selesai. */
export function hitungRingkasan(
  hasil: HasilPercobaan[],
  { selesaiPada, sumber, level }: { selesaiPada: Date; sumber: Sumber; level: number },
): Ringkasan | null {
  const jarakAkhirCm = hitungRataRata(hasil.map((satuan) => satuan.jarakAkhirCm));
  if (jarakAkhirCm === null) return null;

  const waktuGerak = buangNull(hasil.map(({ waktuGerakMs }) => waktuGerakMs));
  return {
    selesaiPada: selesaiPada.toISOString(),
    sumber,
    level,
    jumlahPercobaan: hasil.length,
    jumlahBerhasil: hasil.filter(({ berhasil }) => berhasil).length,
    jarakAkhirCm,
    waktuGerakMs: hitungRataRata(waktuGerak),
    variasiWaktuMs: hitungSimpanganBaku(waktuGerak),
    sparc: hitungRataRata(buangNull(hasil.map(({ sparc }) => sparc))),
    indeksKompensasi: hitungRataRata(
      buangNull(hasil.map(({ indeksKompensasi }) => indeksKompensasi)),
    ),
  };
}

export const angkaAtauNull = (nilai: unknown) => nilai === null || typeof nilai === "number";

export function sesuaiRingkasan(isi: unknown): isi is Ringkasan {
  if (typeof isi !== "object" || isi === null) return false;

  const ringkasan = isi as Record<keyof Ringkasan, unknown>;
  return (
    typeof ringkasan.selesaiPada === "string" &&
    !Number.isNaN(Date.parse(ringkasan.selesaiPada)) &&
    sesuaiSumber(ringkasan.sumber) &&
    typeof ringkasan.level === "number" &&
    typeof ringkasan.jumlahPercobaan === "number" &&
    typeof ringkasan.jumlahBerhasil === "number" &&
    typeof ringkasan.jarakAkhirCm === "number" &&
    angkaAtauNull(ringkasan.waktuGerakMs) &&
    angkaAtauNull(ringkasan.variasiWaktuMs) &&
    angkaAtauNull(ringkasan.sparc) &&
    angkaAtauNull(ringkasan.indeksKompensasi)
  );
}
