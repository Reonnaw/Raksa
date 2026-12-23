import type { Metadata } from "next";
import { SesiLatihan } from "@/komponen/SesiLatihan";

export const metadata: Metadata = { title: "Latihan" };

export default function HalamanLatihan() {
  return (
    <>
      <h1>Latihan</h1>
      <SesiLatihan />
    </>
  );
}
