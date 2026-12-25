import type { HasilLatihan, KirimanLatihan } from "./hasil";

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

type Tabel = "hasil_latihan" | "percobaan_latihan";

/** Melempar galat jika Supabase tidak terjangkau atau menolak. */
async function panggilTabel(tabel: Tabel, kueri: Record<string, string>, pilihan?: RequestInit) {
  // Jalur diganti seluruhnya, karena alamat dari dasbor kadang sudah berisi /rest/v1.
  const alamat = new URL(`/rest/v1/${tabel}`, process.env.SUPABASE_URL);
  alamat.search = new URLSearchParams(kueri).toString();
  const jawaban = await fetch(alamat, {
    ...pilihan,
    headers: { ...pilihan?.headers, apikey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "" },
    signal: AbortSignal.timeout(BATAS_TUNGGU_MS),
  });
  if (!jawaban.ok) throw new Error(`Supabase ${jawaban.status}: ${await jawaban.text()}`);
  return jawaban;
}

/** Baris yang kuncinya sudah ada dilewati, jadi aman dikirim ulang. */
async function tambahBaris(tabel: Tabel, kunci: string, baris: object): Promise<void> {
  await panggilTabel(
    tabel,
    { on_conflict: kunci },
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

/** Sesi disimpan lebih dulu, karena tiap percobaan menunjuk ke sesinya. */
export async function simpanKeTabel(kiriman: KirimanLatihan): Promise<void> {
  const { peserta, selesaiPada, kalibrasi, percobaan = [] } = kiriman;

  await tambahBaris("hasil_latihan", "peserta,selesai_pada", {
    ...Object.fromEntries(DAFTAR_KOLOM.map(([nama, kolom]) => [kolom, kiriman[nama]])),
    ...(kalibrasi && {
      jangkauan_cm: kalibrasi.jangkauanCm,
      sudut_awal: kalibrasi.sudutAwal,
      sparc_awal: kalibrasi.sparcAwal,
    }),
  });
  if (percobaan.length === 0) return;

  await tambahBaris(
    "percobaan_latihan",
    "peserta,selesai_pada,urutan",
    percobaan.map((satuan, indeks) => ({
      peserta,
      selesai_pada: selesaiPada,
      urutan: indeks + 1,
      level: satuan.level,
      target_x_cm: satuan.target.x,
      target_y_cm: satuan.target.y,
      radius_target_cm: satuan.radiusTargetCm,
      berhasil: satuan.berhasil,
      jarak_akhir_cm: satuan.jarakAkhirCm,
      waktu_gerak_ms: satuan.waktuGerakMs,
      sparc: satuan.sparc,
      indeks_kompensasi: satuan.indeksKompensasi,
      // Semua baris harus punya kolom yang sama, jadi yang kosong ditulis null.
      rekaman: satuan.rekaman ?? null,
    })),
  );
}

/** Sesi terbaru lebih dulu. */
export async function bacaDariTabel(peserta: string): Promise<unknown> {
  const jawaban = await panggilTabel("hasil_latihan", {
    select: DAFTAR_KOLOM.map(([nama, kolom]) => `${nama}:${kolom}`).join(","),
    peserta: `eq.${peserta}`,
    order: `${KOLOM.selesaiPada}.desc`,
    limit: JUMLAH_SESI_MAKS,
  });
  return jawaban.json();
}
