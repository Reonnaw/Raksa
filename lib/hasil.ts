import { sesuaiPeserta } from "./pengaturan";
import { sesuaiRingkasan, type Ringkasan } from "./ringkasan";

/** Ringkasan satu sesi milik satu peserta, seperti yang disimpan di Supabase. */
export type HasilLatihan = Ringkasan & { peserta: string };

export function sesuaiHasil(isi: unknown): isi is HasilLatihan {
  return sesuaiRingkasan(isi) && sesuaiPeserta((isi as Partial<HasilLatihan>).peserta);
}
