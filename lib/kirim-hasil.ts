import { sesuaiHasil, sesuaiKiriman, type HasilLatihan, type KirimanLatihan } from "./hasil";
import { bacaTeks, simpan, uraikan } from "./penyimpanan";

const KUNCI_ANTREAN = "raksa.antrean-hasil";

export type StatusKirim = "terkirim" | "kode-salah" | "belum-diatur" | "gagal";

export const TULISAN_KIRIM_GAGAL: Record<Exclude<StatusKirim, "terkirim">, string> = {
  "kode-salah": "Kode akses ditolak. Perbaiki di Pengaturan.",
  "belum-diatur": "Penyimpanan di server belum diatur. Beri tahu tim RAKSA.",
  gagal: "Penyimpanan tidak bisa dihubungi. Periksa internet, lalu coba lagi.",
};

/** null jika server tidak terjangkau. */
async function mintaServer(
  kodeAkses: string,
  pilihan?: RequestInit,
  kueri = "",
): Promise<Response | null> {
  try {
    return await fetch(`/api/hasil${kueri}`, { ...pilihan, headers: { "x-kode-akses": kodeAkses } });
  } catch {
    return null;
  }
}

function bacaStatus(jawaban: Response | null): StatusKirim {
  if (jawaban?.ok) return "terkirim";
  if (jawaban?.status === 401) return "kode-salah";
  if (jawaban?.status === 503) return "belum-diatur";
  return "gagal";
}

const sesuaiDaftar = (isi: unknown): isi is unknown[] => Array.isArray(isi);

function bacaAntrean(): KirimanLatihan[] {
  return (uraikan(bacaTeks(KUNCI_ANTREAN) ?? "[]", sesuaiDaftar) ?? []).filter(sesuaiKiriman);
}

/** Mengirim hasil yang tertahan. Yang belum terkirim tetap di antrean untuk dicoba lagi. */
export async function kirimAntrean(
  kodeAkses: string,
  antrean = bacaAntrean(),
): Promise<StatusKirim> {
  let statusAkhir: StatusKirim = "terkirim";
  for (const hasil of antrean) {
    const isi = { method: "POST", body: JSON.stringify(hasil) };
    const status = bacaStatus(await mintaServer(kodeAkses, isi));
    if (status === "terkirim") {
      const sisa = bacaAntrean().filter(({ selesaiPada }) => selesaiPada !== hasil.selesaiPada);
      simpan(KUNCI_ANTREAN, sisa);
    } else {
      statusAkhir = status;
    }
  }
  return statusAkhir;
}

const lepasRekaman = (hasil: KirimanLatihan): KirimanLatihan => ({
  ...hasil,
  percobaan: hasil.percobaan?.map((satuan) => ({ ...satuan, rekaman: undefined })),
});

/** Dicatat di antrean dulu, supaya tidak hilang saat internet putus atau halaman ditutup. */
export function kirimHasil(hasil: KirimanLatihan, kodeAkses: string): Promise<StatusKirim> {
  const lama = bacaAntrean();
  const antrean = [...lama, hasil];
  // Saat penyimpanan peramban penuh, rekaman dilepas supaya nilainya tetap tercatat.
  [antrean, [...lama, lepasRekaman(hasil)], antrean.map(lepasRekaman)].some((isi) =>
    simpan(KUNCI_ANTREAN, isi),
  );
  return kirimAntrean(kodeAkses, antrean);
}

/** Daftar kosong jika statusnya bukan "terkirim" atau peserta belum pernah berlatih. */
export async function ambilRiwayat(
  peserta: string,
  kodeAkses: string,
): Promise<{ status: StatusKirim; daftar: HasilLatihan[] }> {
  const jawaban = await mintaServer(kodeAkses, undefined, `?peserta=${peserta}`);
  const isi: unknown = jawaban?.ok ? await jawaban.json().catch(() => null) : null;
  return {
    status: bacaStatus(jawaban),
    daftar: Array.isArray(isi) ? isi.filter(sesuaiHasil) : [],
  };
}
