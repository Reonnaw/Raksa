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

export function susunBaris(ringkasan: Ringkasan) {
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

export function tulisWaktuSelesai(selesaiPada: string): string {
  return new Date(selesaiPada).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });
}

function BagianBerhasil({ jumlahBerhasil, jumlahPercobaan }: Ringkasan) {
  const persen = (jumlahBerhasil / jumlahPercobaan) * 100;

  return (
    <div>
      <p className="text-7xl leading-none font-bold lg:text-8xl">{tulisAngka(persen, "%", 0)}</p>
      <p className="mt-4 text-xl">
        {jumlahBerhasil} dari {jumlahPercobaan} target tercapai
      </p>
      <div aria-hidden="true" className="mt-5 h-3 bg-redup">
        <div className="h-full bg-kartu" style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}

export function RingkasanLatihan({ judul, ringkasan }: { judul: string; ringkasan: Ringkasan }) {
  return (
    <section className="overflow-hidden rounded-besar border border-garis bg-kartu lg:grid lg:grid-cols-[2fr_3fr]">
      <div className="flex flex-col justify-between gap-10 bg-teks p-6 text-kartu lg:p-10">
        <div>
          <h2 className="text-2xl">{judul}</h2>
          <p className="text-garis">
            {tulisWaktuSelesai(ringkasan.selesaiPada)}. Level {ringkasan.level}.{" "}
            {ringkasan.sumber === "alat" ? "Data dari alat." : "Data simulasi, bukan dari alat."}
          </p>
        </div>
        <BagianBerhasil {...ringkasan} />
      </div>
      <dl className="divide-y divide-garis px-6 py-2 lg:px-10 lg:py-5">
        {susunBaris(ringkasan).map(({ nama, arti, nilai }) => (
          <div key={nama} className="flex items-center justify-between gap-5 py-4">
            <dt>
              <span className="block font-bold">{nama}</span>
              <span className="block leading-snug text-redup">{arti}</span>
            </dt>
            <dd className="shrink-0 text-2xl font-bold">{nilai}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
