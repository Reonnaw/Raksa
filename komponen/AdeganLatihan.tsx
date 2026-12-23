"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Saran } from "@/lib/saran";
import type { Adegan } from "./adegan/buatAdegan";
import { IkonStatus } from "./IkonStatus";
import { KipasContoh } from "./KipasContoh";
import { Tombol } from "./Tombol";

/** Three.js cukup besar, jadi baru diunduh setelah tulisan halaman tampil. */
function useAdegan(onSaran: (saran: Saran) => void) {
  const wadahRef = useRef<HTMLDivElement>(null);
  const adeganRef = useRef<Adegan | null>(null);
  const [gagal, setGagal] = useState(false);
  const terimaSaran = useEffectEvent(onSaran);

  useEffect(() => {
    let ditinggalkan = false;

    import("./adegan/buatAdegan")
      .then(({ buatAdegan }) => {
        if (ditinggalkan || !wadahRef.current) return;
        adeganRef.current = buatAdegan(wadahRef.current, {
          kurangiGerak: matchMedia("(prefers-reduced-motion: reduce)").matches,
          onSaran: (saran) => terimaSaran(saran),
        });
      })
      .catch(() => setGagal(true));

    return () => {
      ditinggalkan = true;
      adeganRef.current?.bongkar();
      adeganRef.current = null;
    };
  }, []);

  return { wadahRef, adeganRef, gagal };
}

export function AdeganLatihan() {
  const [saran, setSaran] = useState<Saran | null>(null);
  const [condong, setCondong] = useState(false);
  const { wadahRef, adeganRef, gagal } = useAdegan(setSaran);

  const gantiCondong = () => {
    adeganRef.current?.condongkan(!condong);
    adeganRef.current?.contohkan();
    setCondong(!condong);
  };

  if (gagal) return <KipasContoh />;
  return (
    <div className="flex h-[60dvh] min-h-96 flex-col lg:h-[calc(100dvh-8rem)]">
      <div
        ref={wadahRef}
        role="img"
        aria-label="Seseorang duduk di depan meja, memegang lengan mekanik, dan melihat laptop."
        className="relative min-h-0 flex-1 touch-pan-y"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Tombol ragam="kedua" onClick={() => adeganRef.current?.contohkan()}>
          Lihat contoh gerak
        </Tombol>
        <Tombol ragam="kedua" onClick={gantiCondong}>
          {condong ? "Tegakkan badan" : "Condongkan badan"}
        </Tombol>
        <p
          role="status"
          className={`flex min-h-14 flex-1 basis-60 items-center gap-2 leading-snug ${
            saran?.jenis === "perhatian" ? "text-perhatian" : "text-baik"
          }`}
        >
          {saran && (
            <>
              <IkonStatus jenis={saran.jenis} />
              {saran.teks}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
