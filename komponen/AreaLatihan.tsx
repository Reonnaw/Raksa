"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode, type RefObject } from "react";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import type { Saran } from "@/lib/saran";
import { mulaiSumberSimulasi } from "@/lib/sumber-simulasi";
import { bacaWarnaBidang, gambarBidang } from "./gambarBidang";
import { IkonStatus } from "./IkonStatus";
import type { Pemandangan } from "./pemandangan";

type PropsAreaLatihan = {
  /** Diubah lewat ref supaya gerakan tidak memicu render React. */
  pemandanganRef: RefObject<Pemandangan>;
  onSampel: (sampel: SampelGerak) => void;
  petunjuk: string;
  saran: Saran | null;
  badanCondong?: boolean;
  /** Panel di kanan kanvas pada laptop, di bawahnya pada HP. */
  children: ReactNode;
};

/** Tingginya tetap, supaya kanvas tidak bergeser saat tangan sedang bergerak. */
function PapanPetunjuk({ petunjuk, saran }: Pick<PropsAreaLatihan, "petunjuk" | "saran">) {
  return (
    <div
      role="status"
      className="flex min-h-32 flex-col justify-center gap-1 border-b border-garis px-5 lg:min-h-22"
    >
      <p className="text-xl leading-snug font-bold">{petunjuk}</p>
      {saran && (
        <p
          className={`flex items-start gap-2 leading-snug ${
            saran.jenis === "baik" ? "text-baik" : "text-perhatian"
          }`}
        >
          <IkonStatus jenis={saran.jenis} />
          {saran.teks}
        </p>
      )}
    </div>
  );
}

export function AreaLatihan({
  pemandanganRef,
  onSampel,
  petunjuk,
  saran,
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
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      <div className="shrink-0 overflow-hidden rounded-besar border border-garis bg-kartu lg:w-[min(100%-21rem,(100dvh-12.5rem)*4/3)]">
        <PapanPetunjuk petunjuk={petunjuk} saran={saran} />
        <canvas
          ref={kanvasRef}
          role="img"
          aria-label="Area latihan. Titik awal ada di bawah, target muncul di atasnya."
          className="aspect-4/3 w-full cursor-none touch-none"
        />
      </div>
      <div className="min-w-0 flex-1 space-y-6">{children}</div>
    </div>
  );
}
