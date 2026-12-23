"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Saran } from "@/lib/saran";
import type { Adegan } from "./adegan/buatAdegan";
import type { NamaPandangan } from "./adegan/pandangan";
import { IkonStatus } from "./IkonStatus";
import { KipasContoh } from "./KipasContoh";
import { Tombol } from "./Tombol";

/** Three.js cukup besar, jadi baru diunduh setelah tulisan halaman tampil. */
function useAdegan(pandangan: NamaPandangan, onSaran: (saran: Saran) => void) {
  const wadahRef = useRef<HTMLDivElement>(null);
  const adeganRef = useRef<Adegan | null>(null);
  const [keadaan, setKeadaan] = useState<"memuat" | "siap" | "gagal">("memuat");
  const terimaSaran = useEffectEvent(onSaran);
  const lihatPandangan = useEffectEvent(() => adeganRef.current?.lihat(pandangan));

  useEffect(() => {
    let ditinggalkan = false;

    import("./adegan/buatAdegan")
      .then(({ buatAdegan }) => {
        if (ditinggalkan || !wadahRef.current) return;
        adeganRef.current = buatAdegan(wadahRef.current, {
          kurangiGerak: matchMedia("(prefers-reduced-motion: reduce)").matches,
          onSaran: (saran) => terimaSaran(saran),
        });
        lihatPandangan();
        setKeadaan("siap");
      })
      .catch(() => setKeadaan("gagal"));

    return () => {
      ditinggalkan = true;
      adeganRef.current?.bongkar();
      adeganRef.current = null;
    };
  }, []);

  useEffect(() => lihatPandangan(), [pandangan]);

  return { wadahRef, adeganRef, keadaan };
}

function TulisanSaran({ jenis, teks }: Saran) {
  return (
    <span className={`flex gap-2 ${jenis === "baik" ? "text-baik" : "text-perhatian"}`}>
      <IkonStatus jenis={jenis} />
      {teks}
    </span>
  );
}

export function AdeganLatihan({ pandangan }: { pandangan: NamaPandangan }) {
  const [saran, setSaran] = useState<Saran | null>(null);
  const [condong, setCondong] = useState(false);
  const { wadahRef, adeganRef, keadaan } = useAdegan(pandangan, setSaran);

  const gantiCondong = () => {
    adeganRef.current?.condongkan(!condong);
    adeganRef.current?.contohkan();
    setCondong(!condong);
  };

  if (keadaan === "gagal") return <KipasContoh />;
  return (
    <div className="flex h-full flex-col gap-3">
      <div
        ref={wadahRef}
        role="img"
        aria-label="Seseorang duduk di depan meja, memegang lengan mekanik, dan melihat laptop."
        className="relative min-h-0 flex-1 touch-pan-y overflow-hidden rounded-besar border border-garis bg-lembut"
      >
        {keadaan === "memuat" && (
          <p className="flex h-full items-center justify-center text-redup">Menyiapkan gambar alat.</p>
        )}
      </div>
      <div className="grid grid-cols-2 items-center gap-x-3 lg:grid-cols-[auto_auto_1fr]">
        <Tombol
          ragam="kedua"
          className="max-sm:px-3!"
          onClick={() => adeganRef.current?.contohkan()}
        >
          Contoh gerak
        </Tombol>
        <Tombol ragam="kedua" onClick={gantiCondong}>
          {condong ? "Tegakkan" : "Condongkan"}
        </Tombol>
        <p
          role="status"
          className="col-span-2 flex min-h-14 items-center leading-snug lg:col-span-1 lg:pl-3"
        >
          {saran ? <TulisanSaran {...saran} /> : "Arahkan mouse atau geser jari di atas meja."}
        </p>
      </div>
    </div>
  );
}
