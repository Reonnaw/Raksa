import { TULISAN_KIRIM_GAGAL, type StatusKirim } from "@/lib/kirim-hasil";
import type { Ringkasan } from "@/lib/ringkasan";
import { PesanStatus } from "./PesanStatus";
import { RingkasanLatihan } from "./RingkasanLatihan";
import { Tombol } from "./Tombol";

type Kiriman = StatusKirim | "mengirim" | "tanpa-kode";

type PropsLayarSelesai = {
  /** null jika belum ada percobaan yang selesai. */
  ringkasan: Ringkasan | null;
  tersimpan: boolean;
  kiriman: Kiriman;
};

function PesanKiriman({ kiriman, tersimpan }: Pick<PropsLayarSelesai, "kiriman" | "tersimpan">) {
  switch (kiriman) {
    case "mengirim":
      return <p role="status">Menyimpan hasil ke riwayat.</p>;
    case "terkirim":
      return <PesanStatus jenis="baik">Hasil tersimpan di riwayat.</PesanStatus>;
    case "tanpa-kode":
      return (
        <p className="text-redup">
          Supaya hasil berikutnya masuk riwayat, isi kode peserta dan kode akses di Pengaturan.
        </p>
      );
    default:
      return (
        <PesanStatus jenis="perhatian">
          {TULISAN_KIRIM_GAGAL[kiriman]}
          {tersimpan && " Hasil ini masih ada di peramban dan dikirim ulang saat Riwayat dibuka."}
        </PesanStatus>
      );
  }
}

export function LayarSelesai({ ringkasan, tersimpan, kiriman }: PropsLayarSelesai) {
  return (
    <>
      {ringkasan ? (
        <RingkasanLatihan judul="Hasil latihan" ringkasan={ringkasan} />
      ) : (
        <p>Belum ada percobaan yang selesai.</p>
      )}
      {ringkasan && !tersimpan && (
        <PesanStatus jenis="perhatian">
          Hasil belum tersimpan di peramban. Catat dulu sebelum menutup halaman.
        </PesanStatus>
      )}
      {ringkasan && <PesanKiriman kiriman={kiriman} tersimpan={tersimpan} />}
      <Tombol href="/">Kembali ke beranda</Tombol>
    </>
  );
}
