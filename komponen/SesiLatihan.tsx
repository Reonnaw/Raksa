"use client";

import { useState } from "react";
import { KUNCI_KALIBRASI, sesuaiKalibrasi, type Kalibrasi } from "@/lib/kalibrasi";
import { PERCOBAAN_PER_BLOK, periksaSyarat } from "@/lib/keputusan-level";
import { buatAturanPercobaan } from "@/lib/level";
import type { PercobaanSelesai } from "@/lib/percobaan";
import { catatPercobaan, mulaiBlokBerikutnya, nilaiPercobaan, SESI_BARU } from "@/lib/sesi";
import { AreaLatihan } from "./AreaLatihan";
import { DaftarSyarat } from "./DaftarSyarat";
import { Kartu } from "./Kartu";
import { Tombol } from "./Tombol";
import { usePercobaan } from "./usePercobaan";
import { useTersimpan } from "./useTersimpan";

function LatihanBerjalan({ kalibrasi }: { kalibrasi: Kalibrasi }) {
  const { jangkauanCm, sparcAwal, sudutAwal } = kalibrasi;
  const [sesi, setSesi] = useState(SESI_BARU);
  const { level, hasilBlok, keputusan } = sesi;

  const catatHasil = (selesai: PercobaanSelesai) => {
    const hasil = nilaiPercobaan(selesai, sudutAwal);
    setSesi((sebelumnya) => catatPercobaan(sebelumnya, hasil, sparcAwal));
  };
  const { pemandanganRef, targetTampil, terimaSampel } = usePercobaan({
    aturan: keputusan ? null : buatAturanPercobaan(level, jangkauanCm, hasilBlok.length),
    onSelesai: catatHasil,
  });

  if (keputusan) {
    return (
      <Kartu judul="Waktunya istirahat">
        <p className="mb-5">Delapan percobaan selesai. Istirahat dulu sebentar.</p>
        <Tombol onClick={() => setSesi(mulaiBlokBerikutnya)}>Lanjut latihan</Tombol>
      </Kartu>
    );
  }

  return (
    <AreaLatihan pemandanganRef={pemandanganRef} onSampel={terimaSampel}>
      <Kartu judul={`Level ${level}`}>
        <p className="mb-3 text-redup">
          Percobaan {hasilBlok.length + 1} dari {PERCOBAAN_PER_BLOK}
        </p>
        <p className="mb-5">
          {targetTampil
            ? "Gerakkan perlahan ke lingkaran target."
            : "Kembali ke lingkaran bawah, lalu diam sebentar."}
        </p>
        <DaftarSyarat
          syarat={hasilBlok.length > 0 ? periksaSyarat(hasilBlok, sparcAwal) : null}
        />
      </Kartu>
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
