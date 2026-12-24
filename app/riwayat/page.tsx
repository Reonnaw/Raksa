import type { Metadata } from "next";
import { RiwayatLatihan } from "@/komponen/RiwayatLatihan";

export const metadata: Metadata = { title: "Riwayat" };

export default function HalamanRiwayat() {
  return (
    <>
      <h1>Riwayat latihan</h1>
      <RiwayatLatihan />
    </>
  );
}
