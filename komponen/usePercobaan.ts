"use client";

import { useRef, useState } from "react";
import {
  hitungKemajuanBertahan,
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
  jangkauanAwalCm: number | null;
  onSelesai: (hasil: PercobaanSelesai) => void;
};

/** Menjalankan percobaan demi percobaan dan memperbarui gambar lewat ref. */
export function usePercobaan({ aturan, jangkauanAwalCm, onSelesai }: PilihanPercobaan) {
  const pemandanganRef = useRef<Pemandangan>({
    jangkauanCm: jangkauanAwalCm,
    target: null,
    hasil: null,
    jejak: [],
    kursor: null,
    kemajuan: 0,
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

    const keadaan = majukanPercobaan(keadaanRef.current, sampel, aturan);
    keadaanRef.current = keadaan;
    perbaruiPemandangan({ kemajuan: hitungKemajuanBertahan(keadaan, sampel.waktu) });
    if (keadaan.tahap === "menunggu") return;

    const target = { pusat: aturan.target, radiusCm: aturan.radiusTargetCm };
    if (keadaan.tahap === "selesai") {
      ulangPercobaan();
      perbaruiPemandangan({
        hasil: { ...target, berhasil: keadaan.berhasil },
        jejak: keadaan.rekaman,
      });
      onSelesai(keadaan);
      return;
    }
    perbaruiPemandangan({ target, hasil: null, jejak: keadaan.rekaman });
    setTargetTampil(true);
  };

  return { pemandanganRef, targetTampil, terimaSampel, ulangPercobaan, perbaruiPemandangan };
}
