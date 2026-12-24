"use client";

import { pilihKunciRingkasan, sesuaiRingkasan } from "@/lib/ringkasan";
import { RingkasanLatihan } from "./RingkasanLatihan";
import { usePengaturan } from "./usePengaturan";
import { useTersimpan } from "./useTersimpan";

export function LatihanTerakhir() {
  const peserta = usePengaturan()?.peserta ?? "";
  const ringkasan = useTersimpan(pilihKunciRingkasan(peserta), sesuaiRingkasan);

  if (ringkasan === undefined) return null;
  if (ringkasan === null) {
    return (
      <p className="border-t border-garis pt-6 text-redup">
        Belum ada latihan yang selesai. Hasil terakhirmu nanti muncul di sini.
      </p>
    );
  }
  return <RingkasanLatihan judul="Latihan terakhir" ringkasan={ringkasan} />;
}
