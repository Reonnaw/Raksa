"use client";

import { useMemo, useSyncExternalStore } from "react";
import { bacaTeks, uraikan } from "@/lib/penyimpanan";

function langgananPerubahan(beriTahu: () => void) {
  window.addEventListener("storage", beriTahu);
  return () => window.removeEventListener("storage", beriTahu);
}

/** undefined selama halaman belum sempat membaca peramban, null jika tidak ada data yang sah. */
export function useTersimpan<T>(
  kunci: string,
  sesuai: (isi: unknown) => isi is T,
): T | null | undefined {
  const teks = useSyncExternalStore(
    langgananPerubahan,
    () => bacaTeks(kunci),
    () => undefined,
  );
  return useMemo(
    () => (typeof teks === "string" ? uraikan(teks, sesuai) : teks),
    [teks, sesuai],
  );
}
