import type { Metadata } from "next";
import { AlurKalibrasi } from "@/komponen/AlurKalibrasi";

export const metadata: Metadata = { title: "Atur posisi" };

export default function HalamanKalibrasi() {
  return (
    <>
      <h1>Atur posisi awal</h1>
      <AlurKalibrasi />
    </>
  );
}
