"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { HasilLatihan } from "@/lib/hasil";
import {
  ambilRiwayat,
  kirimAntrean,
  TULISAN_KIRIM_GAGAL,
  type StatusKirim,
} from "@/lib/kirim-hasil";
import type { Pengaturan } from "@/lib/pengaturan";
import { PesanStatus } from "./PesanStatus";
import { susunBaris, tulisWaktuSelesai } from "./RingkasanLatihan";
import { Tombol } from "./Tombol";
import { usePengaturan } from "./usePengaturan";

function KartuSesi({ hasil }: { hasil: HasilLatihan }) {
  return (
    <li className="rounded-besar border border-garis bg-kartu p-5 lg:px-8">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6">
        <h2>{tulisWaktuSelesai(hasil.selesaiPada)}</h2>
        <p className="text-redup">{hasil.sumber === "alat" ? "Alat" : "Simulasi"}</p>
      </div>
      <p className="mb-4 text-xl">
        <span className="font-bold">Level {hasil.level}.</span> {hasil.jumlahBerhasil} dari{" "}
        {hasil.jumlahPercobaan} target tercapai
      </p>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-garis pt-4 sm:grid-cols-3 lg:grid-cols-5">
        {susunBaris(hasil).map(({ nama, nilai }) => (
          <div key={nama}>
            <dt className="text-redup">{nama}</dt>
            <dd className="font-bold">{nilai}</dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

function Ajakan({ children, href, tombol }: { children: ReactNode; href: string; tombol: string }) {
  return (
    <section className="max-w-3xl space-y-6 rounded-besar border border-garis bg-kartu p-5 lg:p-8">
      <p className="text-xl">{children}</p>
      <Tombol href={href}>{tombol}</Tombol>
    </section>
  );
}

type IsiRiwayat = { status: StatusKirim; daftar: HasilLatihan[] };

function DaftarRiwayat({ peserta, kodeAkses }: Pengaturan) {
  /** null selama riwayat masih diambil. */
  const [isi, setIsi] = useState<IsiRiwayat | null>(null);
  const [urutanCoba, setUrutanCoba] = useState(0);

  useEffect(() => {
    let ditinggalkan = false;
    // Hasil yang tertahan dikirim dulu, supaya ikut muncul di daftar.
    kirimAntrean(kodeAkses)
      .then(() => ambilRiwayat(peserta, kodeAkses))
      .then((baru) => {
        if (!ditinggalkan) setIsi(baru);
      });
    return () => {
      ditinggalkan = true;
    };
  }, [peserta, kodeAkses, urutanCoba]);

  const cobaLagi = () => {
    setIsi(null);
    setUrutanCoba(urutanCoba + 1);
  };

  if (isi === null) return <p role="status">Mengambil riwayat {peserta}.</p>;
  if (isi.status !== "terkirim") {
    return (
      <>
        <PesanStatus jenis="perhatian">{TULISAN_KIRIM_GAGAL[isi.status]}</PesanStatus>
        <Tombol onClick={cobaLagi}>Coba lagi</Tombol>
      </>
    );
  }
  if (isi.daftar.length === 0) {
    return (
      <Ajakan href="/latihan" tombol="Mulai latihan">
        Belum ada latihan milik {peserta}. Hasilnya muncul di sini setelah latihan selesai.
      </Ajakan>
    );
  }
  return (
    <>
      <p>Milik {peserta}, terbaru di atas.</p>
      <ul className="space-y-4">
        {isi.daftar.map((hasil) => (
          <KartuSesi key={hasil.selesaiPada} hasil={hasil} />
        ))}
      </ul>
    </>
  );
}

export function RiwayatLatihan() {
  const pengaturan = usePengaturan();

  if (!pengaturan) return null;
  if (!pengaturan.peserta || !pengaturan.kodeAkses) {
    return (
      <Ajakan href="/pengaturan" tombol="Buka Pengaturan">
        Riwayat perlu kode peserta dan kode akses. Isi keduanya di Pengaturan.
      </Ajakan>
    );
  }
  return <DaftarRiwayat {...pengaturan} />;
}
