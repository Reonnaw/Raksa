import type { Metadata } from "next";
import { FormPengaturan } from "@/komponen/FormPengaturan";

export const metadata: Metadata = { title: "Pengaturan" };

export default function HalamanPengaturan() {
  return (
    <>
      <h1>Pengaturan</h1>
      <FormPengaturan />
    </>
  );
}
