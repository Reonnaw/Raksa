"use client";

import { KUNCI_KALIBRASI, sesuaiKalibrasi } from "@/lib/kalibrasi";
import { Tombol } from "./Tombol";
import { useTersimpan } from "./useTersimpan";

export function TombolMulai() {
  const kalibrasi = useTersimpan(KUNCI_KALIBRASI, sesuaiKalibrasi);

  // Belum terbaca: tombol disembunyikan sesaat supaya tidak berganti di depan mata.
  if (kalibrasi === undefined) return <span className="min-h-14" />;
  if (!kalibrasi) return <Tombol href="/kalibrasi">Atur posisi awal</Tombol>;
  return (
    <>
      <Tombol href="/latihan">Mulai latihan</Tombol>
      <Tombol ragam="kedua" href="/kalibrasi">
        Atur ulang posisi
      </Tombol>
    </>
  );
}
