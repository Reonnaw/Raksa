import type { Ringkasan } from "@/lib/ringkasan";
import { PesanStatus } from "./PesanStatus";
import { RingkasanLatihan } from "./RingkasanLatihan";
import { Tombol } from "./Tombol";

type PropsLayarSelesai = {
  /** null jika belum ada percobaan yang selesai. */
  ringkasan: Ringkasan | null;
  tersimpan: boolean;
};

export function LayarSelesai({ ringkasan, tersimpan }: PropsLayarSelesai) {
  return (
    <>
      {ringkasan ? (
        <RingkasanLatihan judul="Hasil latihan" ringkasan={ringkasan} />
      ) : (
        <p>Belum ada percobaan yang selesai.</p>
      )}
      {ringkasan && !tersimpan && (
        <PesanStatus jenis="perhatian">
          Hasil belum tersimpan. Catat dulu sebelum menutup halaman.
        </PesanStatus>
      )}
      <Tombol href="/">Kembali ke beranda</Tombol>
    </>
  );
}
