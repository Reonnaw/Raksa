import type { Pengaturan } from "./pengaturan";
import { RADIUS_TITIK_AWAL_CM, type AturanPercobaan } from "./percobaan";
import type { Titik } from "./posisi";

// BELUM DIVERIFIKASI: semua angka di berkas ini rancangan awal tim.
export const LEVEL_TERENDAH = 1;
export const LEVEL_TERTINGGI = 10;

export const TITIK_AWAL_CM: Titik = { x: 0, y: 10 };

const RADIUS_TARGET_LEVEL_1_CM = 3.2;
const PENGURANGAN_RADIUS_CM = 0.2;
const BAGIAN_JANGKAUAN_LEVEL_1 = 0.45;
const TAMBAHAN_BAGIAN_JANGKAUAN = 0.05;
const BATAS_WAKTU_LEVEL_1_MS = 12_000;
const PENGURANGAN_WAKTU_MS = 600;
/** Celah antara tepi titik awal dan tepi target, supaya target tidak langsung tersentuh. */
const CELAH_MIN_CM = 1;

/** Arah target dari titik awal. 0 berarti lurus ke depan, positif ke kanan. */
const ARAH_TARGET_DERAJAT = [0, -30, 30, -15, 15, -30, 30, 0];

/** Level dari simulasi tidak berlaku untuk alat, begitu juga milik peserta lain. */
export function pilihKunciLevel({ sumber, peserta }: Pengaturan): string {
  return `raksa.level.${sumber}.${peserta}`;
}

export function sesuaiLevel(isi: unknown): isi is number {
  return (
    typeof isi === "number" &&
    Number.isInteger(isi) &&
    isi >= LEVEL_TERENDAH &&
    isi <= LEVEL_TERTINGGI
  );
}

export function hitungUkuranLevel(level: number, jangkauanCm: number) {
  const tingkat = level - LEVEL_TERENDAH;
  const radiusTargetCm = RADIUS_TARGET_LEVEL_1_CM - PENGURANGAN_RADIUS_CM * tingkat;
  const jarakMenurutLevel =
    jangkauanCm * (BAGIAN_JANGKAUAN_LEVEL_1 + TAMBAHAN_BAGIAN_JANGKAUAN * tingkat);

  return {
    radiusTargetCm,
    jarakCm: Math.max(jarakMenurutLevel, RADIUS_TITIK_AWAL_CM + radiusTargetCm + CELAH_MIN_CM),
    batasWaktuMs: BATAS_WAKTU_LEVEL_1_MS - PENGURANGAN_WAKTU_MS * tingkat,
  };
}

/** Urutan dimulai dari 0 dan menentukan arah target. */
export function buatAturanPercobaan(
  level: number,
  jangkauanCm: number,
  urutan: number,
): AturanPercobaan {
  const { radiusTargetCm, jarakCm, batasWaktuMs } = hitungUkuranLevel(level, jangkauanCm);
  const arah = (ARAH_TARGET_DERAJAT[urutan % ARAH_TARGET_DERAJAT.length] * Math.PI) / 180;

  return {
    titikAwal: TITIK_AWAL_CM,
    target: {
      x: TITIK_AWAL_CM.x + jarakCm * Math.sin(arah),
      y: TITIK_AWAL_CM.y + jarakCm * Math.cos(arah),
    },
    radiusTargetCm,
    batasWaktuMs,
  };
}
