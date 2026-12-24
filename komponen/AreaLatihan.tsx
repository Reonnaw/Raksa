"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { Sumber } from "@/lib/pengaturan";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import type { Saran } from "@/lib/saran";
import { mulaiSumberAlat, TULISAN_STATUS_ALAT, type StatusAlat } from "@/lib/sumber-alat";
import { mulaiSumberSimulasi } from "@/lib/sumber-simulasi";
import { bacaWarnaBidang, gambarBidang } from "./gambarBidang";
import { IkonStatus } from "./IkonStatus";
import type { Pemandangan } from "./pemandangan";

type PropsAreaLatihan = {
  /** Diubah lewat ref supaya gerakan tidak memicu render React. */
  pemandanganRef: RefObject<Pemandangan>;
  sumber: Sumber;
  onSampel: (sampel: SampelGerak) => void;
  /** Dipanggil saat data alat yang sedang mengalir berhenti. */
  onPutus: () => void;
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
      className="flex min-h-38 flex-col justify-center gap-2 bg-teks p-4 text-kartu lg:min-h-24 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-6 lg:py-3"
    >
      <p className="text-xl leading-snug font-bold lg:text-2xl">{petunjuk}</p>
      {saran && (
        <p
          className={`flex items-start gap-2 rounded-sedang px-3 py-2 leading-snug lg:max-w-[17rem] ${
            saran.jenis === "baik"
              ? "bg-baik-latar text-baik"
              : "bg-perhatian-latar text-perhatian"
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
  sumber,
  onSampel,
  onPutus,
  petunjuk,
  saran,
  badanCondong = false,
  children,
}: PropsAreaLatihan) {
  const kanvasRef = useRef<HTMLCanvasElement>(null);
  const [statusAlat, setStatusAlat] = useState<StatusAlat>("menyambung");
  const terimaSampel = useEffectEvent(onSampel);
  const saatPutus = useEffectEvent(onPutus);
  const apakahBadanCondong = useEffectEvent(() => badanCondong);

  useEffect(() => {
    const kanvas = kanvasRef.current;
    const ctx = kanvas?.getContext("2d");
    if (!kanvas || !ctx) return;

    const warna = bacaWarnaBidang(kanvas);
    const hentikanSumber =
      sumber === "alat"
        ? mulaiSumberAlat({
            terimaSampel: (sampel) => terimaSampel(sampel),
            gantiStatus: setStatusAlat,
            saatPutus: () => saatPutus(),
          })
        : mulaiSumberSimulasi(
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
  }, [pemandanganRef, sumber]);

  const alatBelumSiap = sumber === "alat" && statusAlat !== "aktif";

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      <div className="shrink-0 overflow-hidden rounded-besar bg-lembut lg:w-[min(100%-22rem,(100dvh-13.75rem)*4/3)]">
        <PapanPetunjuk
          petunjuk={alatBelumSiap ? TULISAN_STATUS_ALAT[statusAlat] : petunjuk}
          saran={alatBelumSiap ? null : saran}
        />
        <canvas
          ref={kanvasRef}
          role="img"
          aria-label="Area latihan. Titik awal ada di bawah, target muncul di atasnya."
          className={`aspect-4/3 w-full ${sumber === "simulasi" ? "cursor-none touch-none" : ""}`}
        />
      </div>
      <div className="@container min-w-0 flex-1 space-y-6 rounded-besar border border-garis bg-kartu p-5 lg:p-6">
        {children}
      </div>
    </div>
  );
}
