"use client";

import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import { mulaiSumberSimulasi } from "@/lib/sumber-simulasi";
import { bacaWarnaBidang, gambarBidang, type Pemandangan } from "./gambarBidang";

type PropsAreaLatihan = {
  /** Diubah lewat ref supaya gerakan tidak memicu render React. */
  pemandanganRef: RefObject<Pemandangan>;
  onSampel: (sampel: SampelGerak) => void;
};

export function AreaLatihan({ pemandanganRef, onSampel }: PropsAreaLatihan) {
  const kanvasRef = useRef<HTMLCanvasElement>(null);
  const terimaSampel = useEffectEvent(onSampel);

  useEffect(() => {
    const kanvas = kanvasRef.current;
    const ctx = kanvas?.getContext("2d");
    if (!kanvas || !ctx) return;

    const warna = bacaWarnaBidang(kanvas);
    const hentikanSumber = mulaiSumberSimulasi(kanvas, (sampel) => terimaSampel(sampel));
    let bingkai = 0;
    const gambarUlang = () => {
      gambarBidang(ctx, pemandanganRef.current, warna);
      bingkai = requestAnimationFrame(gambarUlang);
    };
    gambarUlang();

    return () => {
      hentikanSumber();
      cancelAnimationFrame(bingkai);
    };
  }, [pemandanganRef]);

  return (
    <canvas
      ref={kanvasRef}
      role="img"
      aria-label="Area latihan. Titik awal ada di bawah, target muncul di atasnya."
      className="aspect-4/3 w-full max-w-[calc((100dvh-11rem)*4/3)] cursor-none touch-none rounded-besar border border-garis bg-kartu"
    />
  );
}
