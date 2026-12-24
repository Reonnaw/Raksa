"use client";

import { Tombol } from "./Tombol";
import { useKalibrasiTersimpan } from "./usePengaturan";

export function TombolMulai() {
  const kalibrasi = useKalibrasiTersimpan();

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
