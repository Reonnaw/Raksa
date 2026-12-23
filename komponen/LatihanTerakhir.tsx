"use client";

import { KUNCI_RINGKASAN, sesuaiRingkasan } from "@/lib/ringkasan";
import { RingkasanLatihan } from "./RingkasanLatihan";
import { useTersimpan } from "./useTersimpan";

export function LatihanTerakhir() {
  const ringkasan = useTersimpan(KUNCI_RINGKASAN, sesuaiRingkasan);

  if (ringkasan === undefined) return null;
  if (ringkasan === null) return <p>Belum ada latihan yang selesai.</p>;
  return <RingkasanLatihan judul="Latihan terakhir" ringkasan={ringkasan} />;
}
