"use client";

import { useRef, useState } from "react";
import { KALIBRASI_BARU, majukanKalibrasi, type KeadaanKalibrasi } from "@/lib/kalibrasi";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import { AreaLatihan } from "./AreaLatihan";
import type { Pemandangan } from "./gambarBidang";
import { Kartu } from "./Kartu";
import { PesanStatus } from "./PesanStatus";
import { Tombol } from "./Tombol";

function PetunjukTahap({ keadaan }: { keadaan: KeadaanKalibrasi }) {
  switch (keadaan.tahap) {
    case "duduk":
      return (
        <Kartu judul="Langkah 1: duduk tegak">
          <p>Duduk tegak. Diamkan kursor di lingkaran bawah.</p>
        </Kartu>
      );
    case "jangkauan":
      return (
        <Kartu judul="Langkah 2: jangkauan nyaman">
          <p>Jangkau ke depan sejauh yang nyaman. Lalu kembali ke lingkaran.</p>
          {keadaan.terlaluPendek && (
            <p className="mt-3">Coba sedikit lebih jauh jika masih nyaman.</p>
          )}
        </Kartu>
      );
    case "selesai":
      return (
        <PesanStatus jenis="baik">
          Jangkauan nyaman tercatat: {Math.round(keadaan.jangkauanCm)} cm.
        </PesanStatus>
      );
  }
}

/** Keadaan berubah tiap sampel, tetapi layar hanya perlu berubah saat petunjuknya berbeda. */
function petunjukBerubah(lama: KeadaanKalibrasi, baru: KeadaanKalibrasi): boolean {
  if (lama.tahap !== baru.tahap) return true;
  return (
    lama.tahap === "jangkauan" &&
    baru.tahap === "jangkauan" &&
    lama.terlaluPendek !== baru.terlaluPendek
  );
}

export function AlurKalibrasi() {
  const pemandanganRef = useRef<Pemandangan>({ target: null, jejak: [], kursor: null });
  const keadaanRef = useRef(KALIBRASI_BARU);
  const [keadaanTampil, setKeadaanTampil] = useState(KALIBRASI_BARU);

  const gantiKeadaan = (baru: KeadaanKalibrasi) => {
    if (petunjukBerubah(keadaanRef.current, baru)) setKeadaanTampil(baru);
    keadaanRef.current = baru;
  };

  const terimaSampel = (sampel: SampelGerak) => {
    pemandanganRef.current.kursor = sampel;
    gantiKeadaan(majukanKalibrasi(keadaanRef.current, sampel));
  };

  return (
    <AreaLatihan pemandanganRef={pemandanganRef} onSampel={terimaSampel}>
      <PetunjukTahap keadaan={keadaanTampil} />
      <Tombol ragam="kedua" onClick={() => gantiKeadaan(KALIBRASI_BARU)}>
        Ulangi dari awal
      </Tombol>
    </AreaLatihan>
  );
}
