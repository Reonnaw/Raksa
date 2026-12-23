"use client";

import { useRef } from "react";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import { AreaLatihan } from "./AreaLatihan";
import type { Pemandangan } from "./gambarBidang";

export function AlurKalibrasi() {
  const pemandanganRef = useRef<Pemandangan>({ target: null, jejak: [], kursor: null });

  const terimaSampel = (sampel: SampelGerak) => {
    pemandanganRef.current.kursor = sampel;
  };

  return (
    <>
      <p>Coba gerakkan mouse atau jari di area ini.</p>
      <AreaLatihan pemandanganRef={pemandanganRef} onSampel={terimaSampel} />
    </>
  );
}
