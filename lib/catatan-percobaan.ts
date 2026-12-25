import type { HasilPercobaan } from "./keputusan-level";
import type { Titik } from "./posisi";
import type { SampelGerak } from "./profil-kecepatan";

/** x dan y dalam cm, milidetik sejak target muncul, lalu sudut badan dalam derajat. */
export type TitikRekaman = [x: number, y: number, waktu: number, sudutBadan: number | null];

/** Satu percobaan lengkap, supaya nilainya bisa dihitung ulang saat rumusnya berubah. */
export type CatatanPercobaan = HasilPercobaan & {
  level: number;
  target: Titik;
  radiusTargetCm: number;
  rekaman: TitikRekaman[];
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
