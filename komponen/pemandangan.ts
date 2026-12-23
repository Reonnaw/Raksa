import {
  hitungKemajuanBertahan,
  majukanPercobaan,
  type AturanPercobaan,
  type KeadaanPercobaan,
} from "@/lib/percobaan";
import type { Titik } from "@/lib/posisi";
import type { SampelGerak } from "@/lib/profil-kecepatan";

export type Lingkaran = { pusat: Titik; radiusCm: number };

export type Pemandangan = {
  /** Digambar sebagai kipas dari titik awal. null jika belum diukur. */
  jangkauanCm: number | null;
  target: Lingkaran | null;
  /** Target sebelumnya, tetap tampil sampai target baru muncul. */
  hasil: (Lingkaran & { berhasil: boolean }) | null;
  jejak: Titik[];
  kursor: Titik | null;
  /** 0 sampai 1, lama tangan bertahan di lingkaran yang sedang dituju. */
  kemajuan: number;
};

export const PEMANDANGAN_KOSONG: Pemandangan = {
  jangkauanCm: null,
  target: null,
  hasil: null,
  jejak: [],
  kursor: null,
  kemajuan: 0,
};

/** Memajukan percobaan satu sampel dan memperbarui isi gambarnya. */
export function majukanPemandangan(
  pemandangan: Pemandangan,
  keadaan: KeadaanPercobaan,
  sampel: SampelGerak,
  aturan: AturanPercobaan,
): KeadaanPercobaan {
  const baru = majukanPercobaan(keadaan, sampel, aturan);
  pemandangan.kursor = sampel;
  pemandangan.kemajuan = hitungKemajuanBertahan(baru, sampel.waktu);
  if (baru.tahap === "menunggu") return baru;

  const target = { pusat: aturan.target, radiusCm: aturan.radiusTargetCm };
  pemandangan.jejak = baru.rekaman;
  pemandangan.target = baru.tahap === "menjangkau" ? target : null;
  pemandangan.hasil = baru.tahap === "selesai" ? { ...target, berhasil: baru.berhasil } : null;
  return baru;
}
