"use client";

import { pilihKunciKalibrasi, sesuaiKalibrasi } from "@/lib/kalibrasi";
import { pilihKunciLevel, sesuaiLevel } from "@/lib/level";
import { KUNCI_PENGATURAN, PENGATURAN_AWAL, sesuaiPengaturan } from "@/lib/pengaturan";
import { useTersimpan } from "./useTersimpan";

/** undefined selama halaman belum sempat membaca peramban. */
export function usePengaturan() {
  const pengaturan = useTersimpan(KUNCI_PENGATURAN, sesuaiPengaturan);
  return pengaturan === null ? PENGATURAN_AWAL : pengaturan;
}

/** Kalibrasi milik sumber dan peserta yang sedang dipilih. null jika belum ada. */
export function useKalibrasiTersimpan() {
  return useTersimpan(pilihKunciKalibrasi(usePengaturan() ?? PENGATURAN_AWAL), sesuaiKalibrasi);
}

/** Level untuk blok berikutnya. null jika peserta belum pernah menyelesaikan satu blok. */
export function useLevelTersimpan() {
  return useTersimpan(pilihKunciLevel(usePengaturan() ?? PENGATURAN_AWAL), sesuaiLevel);
}
