"use client";

import { useEffect, useEffectEvent, useState, type ComponentProps } from "react";
import type { Kalibrasi } from "@/lib/kalibrasi";
import { kirimHasil } from "@/lib/kirim-hasil";
import { buatAturanPercobaan, LEVEL_TERENDAH, pilihKunciLevel } from "@/lib/level";
import type { Pengaturan } from "@/lib/pengaturan";
import { simpan } from "@/lib/penyimpanan";
import type { AturanPercobaan, PercobaanSelesai } from "@/lib/percobaan";
import { hitungRingkasan, pilihKunciRingkasan } from "@/lib/ringkasan";
import { pilihPetunjukGerak, pilihSaran } from "@/lib/saran";
import { buatCatatan, catatPercobaan, mulaiBlokBerikutnya, SESI_BARU } from "@/lib/sesi";
import { AreaLatihan } from "./AreaLatihan";
import { KipasContoh } from "./KipasContoh";
import { LayarIstirahat } from "./LayarIstirahat";
import { LayarSelesai } from "./LayarSelesai";
import { PanelLatihan } from "./PanelLatihan";
import { Tombol } from "./Tombol";
import { useKalibrasiTersimpan, useLevelTersimpan, usePengaturan } from "./usePengaturan";
import { usePercobaan } from "./usePercobaan";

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

function useLatihan({ jangkauanCm, sparcAwal, sudutAwal }: Kalibrasi, levelAwal: number) {
  const [sesi, setSesi] = useState({ ...SESI_BARU, level: levelAwal });
  const [dijeda, setDijeda] = useState(false);
  const { level, hasilBlok, keputusan } = sesi;

  const catatHasil = (percobaan: PercobaanSelesai, aturan: AturanPercobaan) => {
    const catatan = buatCatatan(percobaan, aturan, { level, sudutAwal });
    setSesi((sebelumnya) => catatPercobaan(sebelumnya, catatan, sparcAwal));
  };
  const { pemandanganRef, targetTampil, terimaSampel, ulangPercobaan } = usePercobaan({
    jangkauanAwalCm: jangkauanCm,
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

  const hasilTerakhir = hasilBlok.at(-1);
  const area = {
    pemandanganRef,
    onSampel: terimaSampel,
    onPutus: () => gantiJeda(true),
    petunjuk: dijeda
      ? "Latihan dijeda. Istirahat selama yang kamu perlu."
      : pilihPetunjukGerak(targetTampil),
    saran:
      hasilTerakhir && !targetTampil && !dijeda ? pilihSaran(hasilTerakhir, sparcAwal) : null,
  };
  return { sesi, dijeda, gantiJeda, lanjutBlok, area };
}

type PropsLatihanBerjalan = { kalibrasi: Kalibrasi; pengaturan: Pengaturan; levelAwal: number };

function LatihanBerjalan({ kalibrasi, pengaturan, levelAwal }: PropsLatihanBerjalan) {
  const { sumber, peserta, kodeAkses } = pengaturan;
  const [akhir, setAkhir] = useState<ComponentProps<typeof LayarSelesai> | null>(null);
  const [badanCondong, setBadanCondong] = useState(false);
  const { sesi, dijeda, gantiJeda, lanjutBlok, area } = useLatihan(kalibrasi, levelAwal);
  const { keputusan } = sesi;
  const sedangIstirahat = keputusan !== null;
  const sudahSelesai = akhir !== null;

  // Disimpan tiap blok, supaya tidak hilang saat halaman ditutup tanpa menekan Selesai.
  // Tanpa kode peserta tidak disimpan, karena perangkatnya bisa dipakai bergantian.
  useEffect(() => {
    if (peserta && keputusan) simpan(pilihKunciLevel(pengaturan), keputusan.levelBerikutnya);
  }, [pengaturan, peserta, keputusan]);

  // Di HP, posisi geser layar sebelumnya bisa menyembunyikan judul layar yang baru.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [sedangIstirahat, sudahSelesai]);

  const akhiriLatihan = () => {
    const ringkasan = hitungRingkasan(sesi.semuaHasil, {
      selesaiPada: new Date(),
      sumber,
      level: sesi.level,
    });
    const layar = {
      ringkasan,
      tersimpan: ringkasan !== null && simpan(pilihKunciRingkasan(peserta), ringkasan),
    };
    if (!ringkasan || !peserta || !kodeAkses) return setAkhir({ ...layar, kiriman: "tanpa-kode" });

    setAkhir({ ...layar, kiriman: "mengirim" });
    const hasil = { ...ringkasan, peserta, kalibrasi, percobaan: sesi.semuaHasil };
    kirimHasil(hasil, kodeAkses).then((kiriman) => setAkhir({ ...layar, kiriman }));
  };

  if (akhir) return <LayarSelesai {...akhir} />;
  if (keputusan) {
    return (
      <LayarIstirahat
        level={sesi.level}
        keputusan={keputusan}
        onLanjut={lanjutBlok}
        onSelesai={akhiriLatihan}
      />
    );
  }
  return (
    <AreaLatihan {...area} sumber={sumber} badanCondong={badanCondong}>
      <PanelLatihan
        sesi={sesi}
        sumber={sumber}
        sparcAwal={kalibrasi.sparcAwal}
        dijeda={dijeda}
        badanCondong={badanCondong}
        onGantiBadanCondong={setBadanCondong}
        onGantiJeda={() => gantiJeda(!dijeda)}
        onSelesai={akhiriLatihan}
      />
    </AreaLatihan>
  );
}

export function SesiLatihan() {
  const pengaturan = usePengaturan();
  const kalibrasi = useKalibrasiTersimpan();
  const level = useLevelTersimpan();

  if (pengaturan === undefined || kalibrasi === undefined) return null;
  if (kalibrasi === null) {
    return (
      <section className="grid items-center gap-8 lg:min-h-[calc(100dvh-7.75rem)] lg:grid-cols-[2fr_3fr] lg:gap-12">
        <div>
          <h2 className="mb-4 text-3xl lg:text-5xl lg:leading-[1.15]">Atur posisi awal dulu</h2>
          <p className="mb-8 max-w-[34ch] text-xl">
            Target latihan mengikuti jangkauan nyamanmu, jadi perlu diukur sekali.
          </p>
          <Tombol href="/kalibrasi">Atur posisi awal</Tombol>
        </div>
        <KipasContoh />
      </section>
    );
  }
  return (
    <LatihanBerjalan
      kalibrasi={kalibrasi}
      pengaturan={pengaturan}
      levelAwal={level ?? LEVEL_TERENDAH}
    />
  );
}
