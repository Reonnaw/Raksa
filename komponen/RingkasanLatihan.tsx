import type { Ringkasan } from "@/lib/ringkasan";
import { Kartu } from "./Kartu";

const MS_PER_DETIK = 1000;

function tulisAngka(nilai: number | null, satuan: string, desimal: number): string {
  if (nilai === null) return "Tidak terbaca";
  const angka = nilai.toLocaleString("id-ID", {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal,
  });
  return `${angka}${satuan}`;
}

function tulisDetik(nilaiMs: number | null): string {
  return nilaiMs === null ? "Belum ada" : tulisAngka(nilaiMs / MS_PER_DETIK, " detik", 1);
}

function susunBaris(ringkasan: Ringkasan) {
  const { jumlahBerhasil, jumlahPercobaan, indeksKompensasi } = ringkasan;
  const persenBerhasil = (jumlahBerhasil / jumlahPercobaan) * 100;
  const persenCondong = indeksKompensasi === null ? null : indeksKompensasi * 100;

  return [
    {
      nama: "Target tercapai",
      nilai: `${tulisAngka(persenBerhasil, "%", 0)} (${jumlahBerhasil} dari ${jumlahPercobaan})`,
    },
    { nama: "Jarak akhir ke pusat target", nilai: tulisAngka(ringkasan.jarakAkhirCm, " cm", 1) },
    { nama: "Waktu gerak", nilai: tulisDetik(ringkasan.waktuGerakMs) },
    { nama: "Variasi waktu", nilai: tulisDetik(ringkasan.variasiWaktuMs) },
    { nama: "Kehalusan gerak (makin dekat 0 makin halus)", nilai: tulisAngka(ringkasan.sparc, "", 2) },
    { nama: "Badan condong", nilai: tulisAngka(persenCondong, "% waktu gerak", 0) },
  ];
}

export function RingkasanLatihan({ judul, ringkasan }: { judul: string; ringkasan: Ringkasan }) {
  const waktuSelesai = new Date(ringkasan.selesaiPada).toLocaleString("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <Kartu judul={judul}>
      <p className="mb-3 text-redup">
        {waktuSelesai}. Data {ringkasan.sumber}, bukan dari alat.
      </p>
      <dl>
        {susunBaris(ringkasan).map(({ nama, nilai }) => (
          <div
            key={nama}
            className="flex flex-wrap justify-between gap-x-5 border-t border-garis py-2"
          >
            <dt>{nama}</dt>
            <dd className="font-bold">{nilai}</dd>
          </div>
        ))}
      </dl>
    </Kartu>
  );
}
