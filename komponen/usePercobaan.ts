"use client";

import { useRef, useState } from "react";
import {
  PERCOBAAN_BARU,
  type AturanPercobaan,
  type PercobaanSelesai,
} from "@/lib/percobaan";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import { majukanPemandangan, PEMANDANGAN_KOSONG, type Pemandangan } from "./pemandangan";

type PilihanPercobaan = {
  /** null berarti belum ada percobaan yang berjalan. */
  aturan: AturanPercobaan | null;
  jangkauanAwalCm: number | null;
  onSelesai: (hasil: PercobaanSelesai, aturan: AturanPercobaan) => void;
};

/** Menjalankan percobaan demi percobaan dan memperbarui gambar lewat ref. */
export function usePercobaan({ aturan, jangkauanAwalCm, onSelesai }: PilihanPercobaan) {
  const pemandanganRef = useRef<Pemandangan>({
    ...PEMANDANGAN_KOSONG,
    jangkauanCm: jangkauanAwalCm,
  });
  const keadaanRef = useRef(PERCOBAAN_BARU);
  const [targetTampil, setTargetTampil] = useState(false);

  const perbaruiPemandangan = (perubahan: Partial<Pemandangan>) => {
    Object.assign(pemandanganRef.current, perubahan);
  };

  const ulangPercobaan = () => {
    keadaanRef.current = PERCOBAAN_BARU;
    perbaruiPemandangan({ target: null, hasil: null, jejak: [], kemajuan: 0 });
    setTargetTampil(false);
  };

  const terimaSampel = (sampel: SampelGerak) => {
    perbaruiPemandangan({ kursor: sampel });
    if (!aturan) return;

    const keadaan = majukanPemandangan(
      pemandanganRef.current,
      keadaanRef.current,
      sampel,
      aturan,
    );
    setTargetTampil(keadaan.tahap === "menjangkau");
    if (keadaan.tahap !== "selesai") {
      keadaanRef.current = keadaan;
      return;
    }
    keadaanRef.current = PERCOBAAN_BARU;
    onSelesai(keadaan, aturan);
  };

  return { pemandanganRef, targetTampil, terimaSampel, ulangPercobaan, perbaruiPemandangan };
}
