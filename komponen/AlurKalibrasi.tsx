"use client";

import { useRef, useState } from "react";
import {
  catatGerakAwal,
  hitungKemajuanDuduk,
  JANGKAUAN_MAKS_CM,
  JUMLAH_GERAK_AWAL,
  KALIBRASI_BARU,
  KUNCI_KALIBRASI,
  majukanKalibrasi,
  type KeadaanKalibrasi,
} from "@/lib/kalibrasi";
import { hitungSparc } from "@/lib/kemulusan";
import { buatAturanPercobaan, LEVEL_TERENDAH } from "@/lib/level";
import { simpan } from "@/lib/penyimpanan";
import type { PercobaanSelesai } from "@/lib/percobaan";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import { AreaLatihan } from "./AreaLatihan";
import { Kartu } from "./Kartu";
import { PesanStatus } from "./PesanStatus";
import { Tombol } from "./Tombol";
import { usePercobaan } from "./usePercobaan";

type PropsPetunjuk = {
  keadaan: KeadaanKalibrasi;
  targetTampil: boolean;
  tersimpan: boolean;
};

function PetunjukTahap({ keadaan, targetTampil, tersimpan }: PropsPetunjuk) {
  switch (keadaan.tahap) {
    case "duduk":
      return (
        <Kartu judul="Langkah 1: duduk tegak">
          <p>Duduk tegak. Diamkan kursor di lingkaran bawah.</p>
        </Kartu>
      );
    case "jangkauan":
      return (
        <Kartu judul="Langkah 2: jangkauan nyaman">
          <p>Jangkau ke depan sejauh yang nyaman. Lalu kembali ke lingkaran.</p>
          {keadaan.terlaluPendek && (
            <p className="mt-3">Coba sedikit lebih jauh jika masih nyaman.</p>
          )}
        </Kartu>
      );
    case "gerak":
      return (
        <Kartu judul="Langkah 3: tiga gerak percobaan">
          <p>
            {targetTampil
              ? "Gerakkan perlahan ke lingkaran target."
              : "Diamkan kursor di lingkaran bawah sampai target muncul."}
          </p>
          <p className="mt-3 text-redup">
            Gerak {keadaan.daftarSparc.length + 1} dari {JUMLAH_GERAK_AWAL}
          </p>
        </Kartu>
      );
    case "selesai":
      return tersimpan ? (
        <PesanStatus jenis="baik">
          Posisi awal tersimpan. Jangkauan nyaman {Math.round(keadaan.kalibrasi.jangkauanCm)} cm.
        </PesanStatus>
      ) : (
        <PesanStatus jenis="perhatian">
          Posisi awal belum tersimpan. Izinkan penyimpanan di peramban, lalu ulangi.
        </PesanStatus>
      );
  }
}

/** Keadaan berubah tiap sampel, tetapi layar hanya perlu berubah saat petunjuknya berbeda. */
function petunjukBerubah(lama: KeadaanKalibrasi, baru: KeadaanKalibrasi): boolean {
  if (lama.tahap !== baru.tahap) return true;
  return (
    lama.tahap === "jangkauan" &&
    baru.tahap === "jangkauan" &&
    lama.terlaluPendek !== baru.terlaluPendek
  );
}

function useKalibrasi() {
  const keadaanRef = useRef(KALIBRASI_BARU);
  const [keadaanTampil, setKeadaanTampil] = useState(KALIBRASI_BARU);
  const [tersimpan, setTersimpan] = useState(false);

  const gantiKeadaan = (baru: KeadaanKalibrasi) => {
    keadaanRef.current = baru;
    setKeadaanTampil(baru);
  };

  const catatGerak = ({ berhasil, rekaman }: PercobaanSelesai) => {
    if (keadaanRef.current.tahap !== "gerak") return;

    const baru = catatGerakAwal(keadaanRef.current, berhasil ? hitungSparc(rekaman) : null);
    if (baru.tahap === "selesai") setTersimpan(simpan(KUNCI_KALIBRASI, baru.kalibrasi));
    gantiKeadaan(baru);
  };

  const {
    pemandanganRef,
    targetTampil,
    terimaSampel,
    ulangPercobaan,
    perbaruiPemandangan,
  } = usePercobaan({
    jangkauanAwalCm: null,
    aturan:
      keadaanTampil.tahap === "gerak"
        ? buatAturanPercobaan(
            LEVEL_TERENDAH,
            keadaanTampil.jangkauanCm,
            keadaanTampil.daftarSparc.length,
          )
        : null,
    onSelesai: catatGerak,
  });

  const teruskanSampel = (sampel: SampelGerak) => {
    terimaSampel(sampel);
    const baru = majukanKalibrasi(keadaanRef.current, sampel);
    if (petunjukBerubah(keadaanRef.current, baru)) setKeadaanTampil(baru);
    keadaanRef.current = baru;
    if (baru.tahap === "duduk") perbaruiPemandangan({ kemajuan: hitungKemajuanDuduk(baru) });
    if (baru.tahap === "jangkauan") {
      const jangkauanCm = Math.min(baru.terjauhCm, JANGKAUAN_MAKS_CM);
      perbaruiPemandangan({ kemajuan: 0, jangkauanCm });
    }
  };

  const ulangiKalibrasi = () => {
    ulangPercobaan();
    perbaruiPemandangan({ jangkauanCm: null });
    gantiKeadaan(KALIBRASI_BARU);
  };

  return {
    keadaanTampil,
    tersimpan,
    pemandanganRef,
    targetTampil,
    teruskanSampel,
    ulangiKalibrasi,
  };
}

export function AlurKalibrasi() {
  const {
    keadaanTampil,
    tersimpan,
    pemandanganRef,
    targetTampil,
    teruskanSampel,
    ulangiKalibrasi,
  } = useKalibrasi();

  return (
    <AreaLatihan pemandanganRef={pemandanganRef} onSampel={teruskanSampel}>
      <PetunjukTahap keadaan={keadaanTampil} targetTampil={targetTampil} tersimpan={tersimpan} />
      <div className="flex flex-wrap gap-3">
        {keadaanTampil.tahap === "selesai" && tersimpan && (
          <Tombol href="/latihan">Mulai latihan</Tombol>
        )}
        <Tombol ragam="kedua" onClick={ulangiKalibrasi}>
          Ulangi dari awal
        </Tombol>
      </div>
    </AreaLatihan>
  );
}
