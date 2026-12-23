import type { Ringkasan } from "@/lib/ringkasan";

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
  const { indeksKompensasi } = ringkasan;
  const persenCondong = indeksKompensasi === null ? null : indeksKompensasi * 100;

  return [
    {
      nama: "Jarak akhir",
      arti: "Dari pusat target. Makin kecil makin tepat.",
      nilai: tulisAngka(ringkasan.jarakAkhirCm, " cm", 1),
    },
    {
      nama: "Waktu gerak",
      arti: "Rata-rata sampai masuk target.",
      nilai: tulisDetik(ringkasan.waktuGerakMs),
    },
    {
      nama: "Variasi waktu",
      arti: "Makin kecil makin ajek.",
      nilai: tulisDetik(ringkasan.variasiWaktuMs),
    },
    {
      nama: "Kehalusan gerak",
      arti: "Makin dekat 0 makin halus.",
      nilai: tulisAngka(ringkasan.sparc, "", 2),
    },
    {
      nama: "Badan condong",
      arti: "Bagian dari waktu gerak.",
      nilai: tulisAngka(persenCondong, "%", 0),
    },
  ];
}

function BagianBerhasil({ jumlahBerhasil, jumlahPercobaan }: Ringkasan) {
  const persen = (jumlahBerhasil / jumlahPercobaan) * 100;

  return (
    <div>
      <p className="text-6xl leading-none font-bold">{tulisAngka(persen, "%", 0)}</p>
      <p className="mt-3 text-xl">
        {jumlahBerhasil} dari {jumlahPercobaan} target tercapai
      </p>
      <div aria-hidden="true" className="mt-5 h-4 bg-garis">
        <div className="h-full bg-baik" style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}

export function RingkasanLatihan({ judul, ringkasan }: { judul: string; ringkasan: Ringkasan }) {
  const waktuSelesai = new Date(ringkasan.selesaiPada).toLocaleString("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <section className="rounded-besar border border-garis bg-kartu p-6 lg:p-10">
      <h2 className="text-2xl">{judul}</h2>
      <p className="mb-8 text-redup">
        {waktuSelesai}. Data {ringkasan.sumber}, bukan dari alat.
      </p>
      <div className="grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-14">
        <BagianBerhasil {...ringkasan} />
        <dl>
          {susunBaris(ringkasan).map(({ nama, arti, nilai }) => (
            <div
              key={nama}
              className="flex items-center justify-between gap-5 border-t border-garis py-3"
            >
              <dt>
                <span className="block font-bold">{nama}</span>
                <span className="block leading-snug text-redup">{arti}</span>
              </dt>
              <dd className="shrink-0 text-2xl font-bold">{nilai}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
