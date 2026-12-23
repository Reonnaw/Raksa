"use client";

import { useEffect, useRef, useState } from "react";
import { KipasContoh } from "./KipasContoh";

/** Three.js cukup besar, jadi baru diunduh setelah tulisan halaman tampil. */
export function AdeganLatihan() {
  const wadahRef = useRef<HTMLDivElement>(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let bongkar: (() => void) | undefined;
    let ditinggalkan = false;

    import("./adegan/buatAdegan")
      .then(({ buatAdegan }) => {
        if (!ditinggalkan && wadahRef.current) bongkar = buatAdegan(wadahRef.current);
      })
      .catch(() => setGagal(true));

    return () => {
      ditinggalkan = true;
      bongkar?.();
    };
  }, []);

  if (gagal) return <KipasContoh />;
  return (
    <div
      ref={wadahRef}
      role="img"
      aria-label="Seseorang duduk di depan meja, memegang lengan mekanik, dan melihat laptop."
      className="relative h-[60dvh] min-h-80 lg:h-[calc(100dvh-10rem)]"
    />
  );
}
