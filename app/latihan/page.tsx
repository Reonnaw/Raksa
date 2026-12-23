import type { Metadata } from "next";
import { Tombol } from "@/komponen/Tombol";

export const metadata: Metadata = { title: "Latihan" };

export default function HalamanLatihan() {
  return (
    <>
      <h1>Latihan</h1>
      <p>Posisi awal belum diatur. Atur dulu sebelum berlatih.</p>
      <Tombol href="/kalibrasi">Atur posisi awal</Tombol>
    </>
  );
}
