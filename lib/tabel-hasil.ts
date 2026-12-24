import type { HasilLatihan } from "./hasil";

const KOLOM: Record<keyof HasilLatihan, string> = {
  peserta: "peserta",
  selesaiPada: "selesai_pada",
  sumber: "sumber",
  level: "level",
  jumlahPercobaan: "jumlah_percobaan",
  jumlahBerhasil: "jumlah_berhasil",
  jarakAkhirCm: "jarak_akhir_cm",
  waktuGerakMs: "waktu_gerak_ms",
  variasiWaktuMs: "variasi_waktu_ms",
  sparc: "sparc",
  indeksKompensasi: "indeks_kompensasi",
};
const DAFTAR_KOLOM = Object.entries(KOLOM) as [keyof HasilLatihan, string][];
const BATAS_TUNGGU_MS = 8000;
/** shortcut: hanya sesi terbaru, tambah pembagian halaman jika peserta melewati jumlah ini. */
const JUMLAH_SESI_MAKS = "100";

/** Melempar galat jika Supabase tidak terjangkau atau menolak. */
async function panggilTabel(kueri: Record<string, string>, pilihan?: RequestInit) {
  // Jalur diganti seluruhnya, karena alamat dari dasbor kadang sudah berisi /rest/v1.
  const alamat = new URL("/rest/v1/hasil_latihan", process.env.SUPABASE_URL);
  alamat.search = new URLSearchParams(kueri).toString();
  const jawaban = await fetch(alamat, {
    ...pilihan,
    headers: { ...pilihan?.headers, apikey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "" },
    signal: AbortSignal.timeout(BATAS_TUNGGU_MS),
  });
  if (!jawaban.ok) throw new Error(`Supabase ${jawaban.status}: ${await jawaban.text()}`);
  return jawaban;
}

export async function simpanKeTabel(hasil: HasilLatihan): Promise<void> {
  const baris = Object.fromEntries(DAFTAR_KOLOM.map(([nama, kolom]) => [kolom, hasil[nama]]));
  await panggilTabel(
    { on_conflict: `${KOLOM.peserta},${KOLOM.selesaiPada}` },
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      body: JSON.stringify(baris),
    },
  );
}

/** Sesi terbaru lebih dulu. */
export async function bacaDariTabel(peserta: string): Promise<unknown> {
  const jawaban = await panggilTabel({
    select: DAFTAR_KOLOM.map(([nama, kolom]) => `${nama}:${kolom}`).join(","),
    peserta: `eq.${peserta}`,
    order: `${KOLOM.selesaiPada}.desc`,
    limit: JUMLAH_SESI_MAKS,
  });
  return jawaban.json();
}
