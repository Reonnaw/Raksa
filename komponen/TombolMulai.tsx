"use client";

import { KUNCI_KALIBRASI, sesuaiKalibrasi } from "@/lib/kalibrasi";
import { Tombol } from "./Tombol";
import { useTersimpan } from "./useTersimpan";

export function TombolMulai() {
  const kalibrasi = useTersimpan(KUNCI_KALIBRASI, sesuaiKalibrasi);

  // Belum terbaca: tombolnya tetap ada, karena halaman latihan bisa mengarahkan ke atur posisi.
  if (kalibrasi === undefined) return <Tombol href="/latihan">Mulai latihan</Tombol>;
  if (kalibrasi === null) return <Tombol href="/kalibrasi">Atur posisi awal</Tombol>;
  return (
    <>
      <Tombol href="/latihan">Mulai latihan</Tombol>
      <Tombol ragam="kedua" href="/kalibrasi">
        Atur ulang posisi
      </Tombol>
    </>
  );
}
