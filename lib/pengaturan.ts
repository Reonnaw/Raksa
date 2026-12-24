export const KUNCI_PENGATURAN = "raksa.pengaturan";

export type Sumber = "simulasi" | "alat";

export type Pengaturan = {
  sumber: Sumber;
  /** Kode seperti P01, bukan nama. Kosong jika belum diisi. */
  peserta: string;
  /** Harus sama dengan KODE_AKSES di server. Kosong jika belum diisi. */
  kodeAkses: string;
};

export const PENGATURAN_AWAL: Pengaturan = { sumber: "simulasi", peserta: "", kodeAkses: "" };

/** Sengaja sempit, supaya nama asli tidak ikut tersimpan. */
export const POLA_PESERTA = "[A-Z]{1,3}[0-9]{1,4}";

export function sesuaiSumber(isi: unknown): isi is Sumber {
  return isi === "simulasi" || isi === "alat";
}

export function sesuaiPeserta(isi: unknown): isi is string {
  return typeof isi === "string" && new RegExp(`^${POLA_PESERTA}$`).test(isi);
}

export function sesuaiPengaturan(isi: unknown): isi is Pengaturan {
  if (typeof isi !== "object" || isi === null) return false;

  const { sumber, peserta, kodeAkses } = isi as Record<keyof Pengaturan, unknown>;
  return (
    sesuaiSumber(sumber) &&
    (peserta === "" || sesuaiPeserta(peserta)) &&
    typeof kodeAkses === "string"
  );
}
