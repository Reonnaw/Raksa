"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode, type RefObject } from "react";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import { mulaiSumberSimulasi } from "@/lib/sumber-simulasi";
import { bacaWarnaBidang, gambarBidang, type Pemandangan } from "./gambarBidang";

type PropsAreaLatihan = {
  /** Diubah lewat ref supaya gerakan tidak memicu render React. */
  pemandanganRef: RefObject<Pemandangan>;
  onSampel: (sampel: SampelGerak) => void;
  badanCondong?: boolean;
  /** Panel di kanan kanvas pada laptop, di bawahnya pada HP. */
  children: ReactNode;
};

export function AreaLatihan({
  pemandanganRef,
  onSampel,
  badanCondong = false,
  children,
}: PropsAreaLatihan) {
  const kanvasRef = useRef<HTMLCanvasElement>(null);
  const terimaSampel = useEffectEvent(onSampel);
  const apakahBadanCondong = useEffectEvent(() => badanCondong);

  useEffect(() => {
    const kanvas = kanvasRef.current;
    const ctx = kanvas?.getContext("2d");
    if (!kanvas || !ctx) return;

    const warna = bacaWarnaBidang(kanvas);
    const hentikanSumber = mulaiSumberSimulasi(
      kanvas,
      (sampel) => terimaSampel(sampel),
      () => apakahBadanCondong(),
    );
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
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <canvas
        ref={kanvasRef}
        role="img"
        aria-label="Area latihan. Titik awal ada di bawah, target muncul di atasnya."
        className="aspect-4/3 w-full max-w-[calc((100dvh-11rem)*4/3)] cursor-none touch-none rounded-besar border border-garis bg-kartu"
      />
      <div className="space-y-5">{children}</div>
    </div>
  );
}
