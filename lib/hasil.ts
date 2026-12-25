import { sesuaiCatatan, type CatatanPercobaan } from "./catatan-percobaan";
import { sesuaiKalibrasi, type Kalibrasi } from "./kalibrasi";
import { sesuaiPeserta } from "./pengaturan";
import { sesuaiRingkasan, type Ringkasan } from "./ringkasan";

/** Ringkasan satu sesi milik satu peserta, seperti yang tampil di riwayat. */
export type HasilLatihan = Ringkasan & { peserta: string };

/** Hasil beserta data di baliknya. Keduanya kosong pada hasil yang tertahan dari versi lama. */
export type KirimanLatihan = HasilLatihan & {
  kalibrasi?: Kalibrasi;
  percobaan?: CatatanPercobaan[];
};

export function sesuaiHasil(isi: unknown): isi is HasilLatihan {
  return sesuaiRingkasan(isi) && sesuaiPeserta((isi as Partial<HasilLatihan>).peserta);
}

export function sesuaiKiriman(isi: unknown): isi is KirimanLatihan {
  if (!sesuaiHasil(isi)) return false;

  const { kalibrasi, percobaan } = isi as Record<keyof KirimanLatihan, unknown>;
  return (
    (kalibrasi === undefined || sesuaiKalibrasi(kalibrasi)) &&
    (percobaan === undefined || (Array.isArray(percobaan) && percobaan.every(sesuaiCatatan)))
  );
}
