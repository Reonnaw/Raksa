"use client";

import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { Saran } from "@/lib/saran";
import { mulaiSumberAlat, TULISAN_STATUS_ALAT, type StatusAlat } from "@/lib/sumber-alat";
import type { Adegan } from "./adegan/buatAdegan";
import type { NamaPandangan } from "./adegan/pandangan";
import { IkonStatus } from "./IkonStatus";
import { KipasContoh } from "./KipasContoh";
import { Tombol } from "./Tombol";
import { usePengaturan } from "./usePengaturan";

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

/** Tersambung hanya selama diikuti, karena EMQX membatasi lalu lintas data tiap bulan. */
function useIkutiAlat(adeganRef: RefObject<Adegan | null>, mengikuti: boolean): StatusAlat {
  const [status, setStatus] = useState<StatusAlat>("menyambung");

  useEffect(() => {
    if (!mengikuti) return;
    const hentikanSumber = mulaiSumberAlat({
      terimaSampel: (sampel) => adeganRef.current?.ikuti(sampel),
      gantiStatus: setStatus,
      saatPutus: () => {},
    });
    return () => {
      hentikanSumber();
      adeganRef.current?.berhentiMengikuti();
    };
  }, [adeganRef, mengikuti]);

  return status;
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
  const [mauIkut, setMauIkut] = useState(false);
  const { wadahRef, adeganRef, keadaan } = useAdegan(pandangan, setSaran);
  const pakaiAlat = usePengaturan()?.sumber === "alat";
  const mengikuti = pakaiAlat && mauIkut;
  const statusAlat = useIkutiAlat(adeganRef, mengikuti);
  const petunjuk = mengikuti
    ? TULISAN_STATUS_ALAT[statusAlat]
    : "Arahkan mouse atau geser jari di atas meja.";
  /** Di HP tombol yang mati disembunyikan, supaya adegannya lebih besar. */
  const gayaContoh = mengikuti ? "max-lg:hidden" : "";

  const gantiCondong = () => {
    adeganRef.current?.condongkan(!condong);
    adeganRef.current?.contohkan();
    setCondong(!condong);
  };
  const gantiIkut = () => {
    setMauIkut(!mengikuti);
    setCondong(false);
    setSaran(null);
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
      <div
        className={`grid grid-cols-2 items-center gap-x-3 ${
          pakaiAlat ? "lg:grid-cols-3" : "lg:grid-cols-[auto_auto_1fr]"
        }`}
      >
        <Tombol
          ragam="kedua"
          className={`max-sm:px-3! ${gayaContoh}`}
          disabled={mengikuti}
          onClick={() => adeganRef.current?.contohkan()}
        >
          Contoh gerak
        </Tombol>
        <Tombol
          ragam="kedua"
          className={gayaContoh}
          disabled={mengikuti}
          onClick={gantiCondong}
        >
          {condong ? "Tegakkan" : "Condongkan"}
        </Tombol>
        {pakaiAlat && (
          <Tombol ragam="kedua" className="max-lg:col-span-2 max-lg:mt-3" onClick={gantiIkut}>
            {mengikuti ? "Berhenti ikuti" : "Ikuti alat"}
          </Tombol>
        )}
        <p
          role="status"
          className={`col-span-2 flex min-h-14 items-center leading-snug ${
            pakaiAlat ? "lg:col-span-3" : "lg:col-span-1 lg:pl-3"
          }`}
        >
          {saran && (!mengikuti || statusAlat === "aktif") ? (
            <TulisanSaran {...saran} />
          ) : (
            petunjuk
          )}
        </p>
      </div>
    </div>
  );
}
