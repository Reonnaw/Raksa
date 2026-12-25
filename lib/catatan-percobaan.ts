import type { HasilPercobaan } from "./keputusan-level";
import { sesuaiLevel } from "./level";
import type { Titik } from "./posisi";
import type { SampelGerak } from "./profil-kecepatan";
import { angkaAtauNull } from "./ringkasan";

/** x dan y dalam cm, milidetik sejak target muncul, lalu sudut badan dalam derajat. */
export type TitikRekaman = [x: number, y: number, waktu: number, sudutBadan: number | null];

/** Satu percobaan lengkap, supaya nilainya bisa dihitung ulang saat rumusnya berubah. */
export type CatatanPercobaan = HasilPercobaan & {
  level: number;
  target: Titik;
  radiusTargetCm: number;
  /** Kosong jika dilepas karena penyimpanan peramban penuh. */
  rekaman?: TitikRekaman[];
};

const bulatkan = (nilai: number) => Math.round(nilai * 100) / 100;

/** Dibulatkan ke 0,01 supaya datanya kecil saat dikirim. */
export function ringkasRekaman(rekaman: SampelGerak[]): TitikRekaman[] {
  return rekaman.map(({ x, y, waktu, sudutBadan }) => [
    bulatkan(x),
    bulatkan(y),
    Math.round(waktu - rekaman[0].waktu),
    sudutBadan === null ? null : bulatkan(sudutBadan),
  ]);
}

const semuaAngka = (daftar: unknown[]) => daftar.every((nilai) => typeof nilai === "number");

const sesuaiTitikRekaman = (isi: unknown) =>
  Array.isArray(isi) && isi.length === 4 && semuaAngka(isi.slice(0, 3)) && angkaAtauNull(isi[3]);

export function sesuaiCatatan(isi: unknown): isi is CatatanPercobaan {
  if (typeof isi !== "object" || isi === null) return false;

  const catatan = isi as Record<keyof CatatanPercobaan, unknown>;
  const { x, y } = (catatan.target ?? {}) as Record<keyof Titik, unknown>;
  const { rekaman } = catatan;
  return (
    sesuaiLevel(catatan.level) &&
    typeof catatan.berhasil === "boolean" &&
    semuaAngka([x, y, catatan.radiusTargetCm, catatan.jarakAkhirCm]) &&
    [catatan.waktuGerakMs, catatan.sparc, catatan.indeksKompensasi].every(angkaAtauNull) &&
    (rekaman === undefined || (Array.isArray(rekaman) && rekaman.every(sesuaiTitikRekaman)))
  );
}
