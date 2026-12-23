"use client";

import { useRef, useState } from "react";
import {
  majukanPercobaan,
  PERCOBAAN_BARU,
  type AturanPercobaan,
  type PercobaanSelesai,
} from "@/lib/percobaan";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import type { Pemandangan } from "./gambarBidang";

type PilihanPercobaan = {
  /** null berarti belum ada percobaan yang berjalan. */
  aturan: AturanPercobaan | null;
  onSelesai: (hasil: PercobaanSelesai) => void;
};

/** Menjalankan percobaan demi percobaan dan memperbarui gambar lewat ref. */
export function usePercobaan({ aturan, onSelesai }: PilihanPercobaan) {
  const pemandanganRef = useRef<Pemandangan>({ target: null, jejak: [], kursor: null });
  const keadaanRef = useRef(PERCOBAAN_BARU);
  const [targetTampil, setTargetTampil] = useState(false);

  const ulangPercobaan = () => {
    keadaanRef.current = PERCOBAAN_BARU;
    pemandanganRef.current.target = null;
    setTargetTampil(false);
  };

  const terimaSampel = (sampel: SampelGerak) => {
    const pemandangan = pemandanganRef.current;
    pemandangan.kursor = sampel;
    if (!aturan) return;

    const keadaan = majukanPercobaan(keadaanRef.current, sampel, aturan);
    keadaanRef.current = keadaan;
    if (keadaan.tahap === "menunggu") return;

    pemandangan.jejak = keadaan.rekaman;
    if (keadaan.tahap === "selesai") {
      ulangPercobaan();
      onSelesai(keadaan);
      return;
    }
    pemandangan.target = { pusat: aturan.target, radiusCm: aturan.radiusTargetCm };
    setTargetTampil(true);
  };

  return { pemandanganRef, targetTampil, terimaSampel, ulangPercobaan };
}
