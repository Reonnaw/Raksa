"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { KUNCI_KALIBRASI, sesuaiKalibrasi, type Kalibrasi } from "@/lib/kalibrasi";
import { buatAturanPercobaan } from "@/lib/level";
import type { PercobaanSelesai } from "@/lib/percobaan";
import { catatPercobaan, mulaiBlokBerikutnya, nilaiPercobaan, SESI_BARU } from "@/lib/sesi";
import { AreaLatihan } from "./AreaLatihan";
import { Kartu } from "./Kartu";
import { LayarIstirahat } from "./LayarIstirahat";
import { PanelLatihan } from "./PanelLatihan";
import { Tombol } from "./Tombol";
import { usePercobaan } from "./usePercobaan";
import { useTersimpan } from "./useTersimpan";

/** Waktu sampel melompat saat tab disembunyikan, jadi percobaan yang berjalan diulang. */
function useSaatTabDisembunyikan(jalankan: () => void) {
  const saatDisembunyikan = useEffectEvent(jalankan);

  useEffect(() => {
    const periksaTab = () => {
      if (document.hidden) saatDisembunyikan();
    };
    document.addEventListener("visibilitychange", periksaTab);
    return () => document.removeEventListener("visibilitychange", periksaTab);
  }, []);
}

function useLatihan({ jangkauanCm, sparcAwal, sudutAwal }: Kalibrasi) {
  const [sesi, setSesi] = useState(SESI_BARU);
  const [dijeda, setDijeda] = useState(false);
  const { level, hasilBlok, keputusan } = sesi;

  const catatHasil = (percobaan: PercobaanSelesai) => {
    const hasil = nilaiPercobaan(percobaan, sudutAwal);
    setSesi((sebelumnya) => catatPercobaan(sebelumnya, hasil, sparcAwal));
  };
  const { pemandanganRef, targetTampil, terimaSampel, ulangPercobaan } = usePercobaan({
    aturan:
      keputusan || dijeda ? null : buatAturanPercobaan(level, jangkauanCm, hasilBlok.length),
    onSelesai: catatHasil,
  });
  const gantiJeda = (jeda: boolean) => {
    ulangPercobaan();
    setDijeda(jeda);
  };
  const lanjutBlok = () => {
    setSesi(mulaiBlokBerikutnya);
    gantiJeda(false);
  };
  useSaatTabDisembunyikan(() => gantiJeda(true));

  return { sesi, dijeda, gantiJeda, lanjutBlok, pemandanganRef, targetTampil, terimaSampel };
}

function LatihanBerjalan({ kalibrasi }: { kalibrasi: Kalibrasi }) {
  const [selesai, setSelesai] = useState(false);
  const [badanCondong, setBadanCondong] = useState(false);
  const { sesi, dijeda, gantiJeda, lanjutBlok, pemandanganRef, targetTampil, terimaSampel } =
    useLatihan(kalibrasi);

  if (selesai) {
    return (
      <Kartu judul="Latihan selesai">
        <p className="mb-5">Kamu menyelesaikan {sesi.semuaHasil.length} percobaan.</p>
        <Tombol href="/">Kembali ke beranda</Tombol>
      </Kartu>
    );
  }
  if (sesi.keputusan) {
    return (
      <LayarIstirahat
        level={sesi.level}
        keputusan={sesi.keputusan}
        onLanjut={lanjutBlok}
        onSelesai={() => setSelesai(true)}
      />
    );
  }
  return (
    <AreaLatihan
      pemandanganRef={pemandanganRef}
      onSampel={terimaSampel}
      badanCondong={badanCondong}
    >
      <PanelLatihan
        sesi={sesi}
        sparcAwal={kalibrasi.sparcAwal}
        targetTampil={targetTampil}
        dijeda={dijeda}
        badanCondong={badanCondong}
        onGantiBadanCondong={setBadanCondong}
        onGantiJeda={() => gantiJeda(!dijeda)}
        onSelesai={() => setSelesai(true)}
      />
    </AreaLatihan>
  );
}

export function SesiLatihan() {
  const kalibrasi = useTersimpan(KUNCI_KALIBRASI, sesuaiKalibrasi);

  if (kalibrasi === undefined) return null;
  if (kalibrasi === null) {
    return (
      <>
        <p>Posisi awal belum diatur. Atur dulu sebelum berlatih.</p>
        <Tombol href="/kalibrasi">Atur posisi awal</Tombol>
      </>
    );
  }
  return <LatihanBerjalan kalibrasi={kalibrasi} />;
}
