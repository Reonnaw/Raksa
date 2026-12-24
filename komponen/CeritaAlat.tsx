"use client";

import { useEffect, useRef, useState } from "react";
import type { NamaPandangan } from "./adegan/pandangan";
import { AdeganLatihan } from "./AdeganLatihan";
import { IkonStatus } from "./IkonStatus";
import { TombolMulai } from "./TombolMulai";

type Bagian = { pandangan: NamaPandangan; judul: string; isi: string[] };

const DAFTAR_BAGIAN: Bagian[] = [
  {
    pandangan: "sendi",
    judul: "Lengan mekanik mengikuti tanganmu",
    isi: ["Kamu memegang ujungnya dan bergerak di atas meja.", "Sensor di dua sendi membaca sudutnya."],
  },
  {
    pandangan: "badan",
    judul: "Badan tegak ikut dinilai",
    isi: ["Jadi terlihat kalau badan ikut condong saat tangan menjangkau.", "Tekan tombol Condongkan untuk mencoba."],
  },
  {
    pandangan: "kirim",
    judul: "Geraknya dikirim ke laptop",
    isi: [
      "Papan kecil ESP32 di dalam dudukan mengirim semua sudut lewat Wi-Fi.",
      "Bagian ini masih disiapkan. Untuk sekarang, latihan memakai mouse atau sentuhan.",
    ],
  },
  {
    pandangan: "layar",
    judul: "Kamu meraih target di layar",
    isi: [
      "Kursor bergerak bersama tanganmu.",
      "Level naik kalau target tercapai, gerak halus, dan badan tegak.",
    ],
  },
];

/** Bagian yang melewati garis ini dianggap sedang dibaca. */
const GARIS_BACA = "-62% 0px -38% 0px";

function useBagianDibaca() {
  const kolomRef = useRef<HTMLDivElement>(null);
  const [pandangan, setPandangan] = useState<NamaPandangan>("utuh");

  useEffect(() => {
    if (!kolomRef.current) return;
    const daftarElemen = [...kolomRef.current.children];
    const pengamat = new IntersectionObserver(
      (daftarMasuk) => {
        const masuk = daftarMasuk.find(({ isIntersecting }) => isIntersecting);
        if (!masuk) return;
        const urutan = daftarElemen.indexOf(masuk.target);
        setPandangan(urutan === 0 ? "utuh" : DAFTAR_BAGIAN[urutan - 1].pandangan);
      },
      { rootMargin: GARIS_BACA },
    );
    daftarElemen.forEach((elemen) => pengamat.observe(elemen));
    return () => pengamat.disconnect();
  }, []);

  return { kolomRef, pandangan };
}

function Pembuka() {
  return (
    <section className="flex flex-col justify-center pt-6 pb-16 lg:min-h-[calc(100dvh-7.5rem)] lg:py-0">
      <h1 className="mb-4 text-3xl leading-tight text-balance lg:text-5xl lg:leading-[1.15]">
        Gerakkan tangan, raih target di layar
      </h1>
      <p className="mb-6 max-w-[34ch] text-lg lg:mb-8 lg:text-xl">
        Latihan menjangkau untuk lengan. Alat di meja membaca gerakmu, laptop menunjukkan hasilnya.
      </p>
      <div className="mb-8 flex flex-wrap gap-3">
        <TombolMulai />
      </div>
      <p className="flex max-w-[38ch] items-start gap-3 text-perhatian">
        <IkonStatus jenis="perhatian" />
        Berhenti dan beri tahu pendamping jika terasa nyeri atau pusing.
      </p>
    </section>
  );
}

/** Adegan tetap di tempatnya dan berganti sudut pandang saat tulisan digeser. */
export function CeritaAlat() {
  const { kolomRef, pandangan } = useBagianDibaca();

  return (
    <div className="flex flex-col lg:flex-row lg:gap-12">
      <div className="sticky top-0 z-10 -mx-4 h-[48dvh] border-b border-garis bg-latar px-4 pb-3 lg:top-24 lg:order-last lg:mx-0 lg:h-[calc(100dvh-7.5rem)] lg:flex-1 lg:border-0 lg:p-0">
        <AdeganLatihan pandangan={pandangan} />
      </div>
      <div ref={kolomRef} className="lg:w-[40%]">
        <Pembuka />
        {DAFTAR_BAGIAN.map(({ pandangan: nama, judul, isi }) => (
          <section
            key={nama}
            className="flex min-h-[62dvh] flex-col justify-center gap-4 lg:min-h-[88dvh]"
          >
            <h2 className="text-3xl text-balance lg:text-4xl lg:leading-tight">{judul}</h2>
            {isi.map((kalimat) => (
              <p key={kalimat} className="max-w-[34ch] text-xl">
                {kalimat}
              </p>
            ))}
            {nama === "layar" && (
              <div className="mt-2 flex flex-wrap gap-3">
                <TombolMulai />
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
