"use client";

import { useRef, useState } from "react";
import {
  catatGerakAwal,
  hitungKemajuanDuduk,
  JANGKAUAN_MAKS_CM,
  KALIBRASI_BARU,
  majukanKalibrasi,
  pilihKunciKalibrasi,
  type KeadaanKalibrasi,
} from "@/lib/kalibrasi";
import { hitungSparc } from "@/lib/kemulusan";
import { buatAturanPercobaan, LEVEL_TERENDAH } from "@/lib/level";
import type { Pengaturan } from "@/lib/pengaturan";
import { simpan } from "@/lib/penyimpanan";
import type { PercobaanSelesai } from "@/lib/percobaan";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import { pilihPetunjukGerak, type Saran } from "@/lib/saran";
import { AreaLatihan } from "./AreaLatihan";
import { LangkahKalibrasi } from "./LangkahKalibrasi";
import { Tombol } from "./Tombol";
import { usePengaturan } from "./usePengaturan";
import { usePercobaan } from "./usePercobaan";

function pilihPetunjuk(
  keadaan: KeadaanKalibrasi,
  targetTampil: boolean,
  tersimpan: boolean,
): { petunjuk: string; saran: Saran | null } {
  switch (keadaan.tahap) {
    case "duduk":
      return { petunjuk: "Duduk tegak. Diam di lingkaran bawah.", saran: null };
    case "jangkauan":
      return {
        petunjuk: "Jangkau sejauh yang nyaman, lalu kembali.",
        saran: keadaan.terlaluPendek
          ? { jenis: "perhatian", teks: "Coba sedikit lebih jauh jika masih nyaman." }
          : null,
      };
    case "gerak":
      return { petunjuk: pilihPetunjukGerak(targetTampil), saran: null };
    case "selesai":
      return tersimpan
        ? {
            petunjuk: "Kamu siap berlatih.",
            saran: { jenis: "baik", teks: "Posisi awal tersimpan." },
          }
        : {
            petunjuk: "Posisi awal belum tersimpan.",
            saran: { jenis: "perhatian", teks: "Izinkan penyimpanan di peramban, lalu ulangi." },
          };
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

function useKalibrasi(pengaturan: Pengaturan) {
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
    if (baru.tahap === "selesai") {
      setTersimpan(simpan(pilihKunciKalibrasi(pengaturan), baru.kalibrasi));
    }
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
  /** Jam alat bisa mulai dari awal, jadi rekaman yang belum selesai tidak bisa dilanjutkan. */
  const saatPutus = () => {
    if (keadaanRef.current.tahap !== "selesai") ulangiKalibrasi();
  };

  return {
    keadaanTampil,
    tersimpan,
    pemandanganRef,
    targetTampil,
    teruskanSampel,
    saatPutus,
    ulangiKalibrasi,
  };
}

function KalibrasiBerjalan({ pengaturan }: { pengaturan: Pengaturan }) {
  const {
    keadaanTampil,
    tersimpan,
    pemandanganRef,
    targetTampil,
    teruskanSampel,
    saatPutus,
    ulangiKalibrasi,
  } = useKalibrasi(pengaturan);

  return (
    <AreaLatihan
      pemandanganRef={pemandanganRef}
      sumber={pengaturan.sumber}
      onSampel={teruskanSampel}
      onPutus={saatPutus}
      {...pilihPetunjuk(keadaanTampil, targetTampil, tersimpan)}
    >
      <h1>Atur posisi awal</h1>
      <LangkahKalibrasi keadaan={keadaanTampil} />
      <div className="flex flex-wrap gap-3 border-t border-garis pt-6">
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

export function AlurKalibrasi() {
  const pengaturan = usePengaturan();
  return pengaturan && <KalibrasiBerjalan pengaturan={pengaturan} />;
}
