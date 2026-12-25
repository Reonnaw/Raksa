"use client";

import { useState, type ComponentProps } from "react";
import { KUNCI_PENGATURAN, type Pengaturan, type Sumber } from "@/lib/pengaturan";
import { simpan } from "@/lib/penyimpanan";
import { PeriksaAlat } from "./PeriksaAlat";
import { PesanStatus } from "./PesanStatus";
import { Tombol } from "./Tombol";
import { usePengaturan } from "./usePengaturan";

const PILIHAN_SUMBER: { nilai: Sumber; nama: string; arti: string }[] = [
  { nilai: "simulasi", nama: "Simulasi", arti: "Mouse atau sentuhan. Bisa tanpa internet." },
  { nilai: "alat", nama: "Alat", arti: "Lengan mekanik di meja, lewat internet." },
];

function PilihanSumber({ sumber, onGanti }: { sumber: Sumber; onGanti: (baru: Sumber) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 text-xl font-bold">Gerak dibaca dari</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {PILIHAN_SUMBER.map(({ nilai, nama, arti }) => (
          <label
            key={nilai}
            className="flex cursor-pointer items-start gap-4 rounded-sedang border border-tepi p-4 has-checked:border-aksen has-checked:bg-lembut"
          >
            <input
              type="radio"
              name="sumber"
              className="mt-0.5 size-7 shrink-0 accent-aksen"
              checked={sumber === nilai}
              onChange={() => onGanti(nilai)}
            />
            <span>
              <span className="block font-bold">{nama}</span>
              <span className="block leading-snug">{arti}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type PropsIsian = { id: string; nama: string; petunjuk: string } & ComponentProps<"input">;

function Isian({ id, nama, petunjuk, className = "", ...props }: PropsIsian) {
  return (
    <div>
      <label htmlFor={id} className="block font-bold">
        {nama}
      </label>
      <p id={`${id}-petunjuk`} className="mb-2 leading-snug text-redup">
        {petunjuk}
      </p>
      <input
        id={id}
        name={id}
        aria-describedby={`${id}-petunjuk`}
        autoComplete="off"
        className={`min-h-14 w-full rounded-sedang border border-tepi bg-kartu px-4 ${className}`}
        {...props}
      />
    </div>
  );
}

function IsiPengaturan({ awal }: { awal: Pengaturan }) {
  const [sumber, setSumber] = useState(awal.sumber);
  const [tersimpan, setTersimpan] = useState<boolean | null>(null);

  const simpanIsian: ComponentProps<"form">["onSubmit"] = (peristiwa) => {
    peristiwa.preventDefault();
    const isian = new FormData(peristiwa.currentTarget);
    const baru: Pengaturan = {
      sumber,
      peserta: String(isian.get("peserta")).toUpperCase(),
      kodeAkses: String(isian.get("kodeAkses")).trim(),
    };
    setTersimpan(simpan(KUNCI_PENGATURAN, baru));
  };

  return (
    <form
      onSubmit={simpanIsian}
      onChange={() => setTersimpan(null)}
      className="max-w-3xl space-y-8 rounded-besar border border-garis bg-kartu p-5 lg:p-8"
    >
      <div className="space-y-4">
        <PilihanSumber sumber={sumber} onGanti={setSumber} />
        {sumber === "alat" && <PeriksaAlat />}
      </div>
      <div className="space-y-5 border-t border-garis pt-6">
        <div>
          <h2>Simpan hasil ke riwayat</h2>
          <p>
            Isi keduanya supaya hasil dan rekaman geraknya tersimpan. Jika kosong, hanya hasil
            terakhir yang tersimpan di peramban ini.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Isian
            id="peserta"
            nama="Kode peserta"
            petunjuk="Huruf lalu angka, misalnya P01. Jangan pakai nama asli."
            defaultValue={awal.peserta}
            pattern="[A-Za-z]{1,3}[0-9]{1,4}"
            title="Huruf lalu angka, misalnya P01"
            className="uppercase"
          />
          <Isian
            id="kodeAkses"
            nama="Kode akses"
            petunjuk="Minta ke tim RAKSA. Cukup diisi sekali di perangkat ini."
            type="password"
            defaultValue={awal.kodeAkses}
          />
        </div>
      </div>
      <Tombol type="submit">Simpan pengaturan</Tombol>
      {tersimpan !== null && (
        <PesanStatus jenis={tersimpan ? "baik" : "perhatian"}>
          {tersimpan
            ? "Pengaturan tersimpan."
            : "Belum tersimpan. Izinkan penyimpanan di peramban, lalu coba lagi."}
        </PesanStatus>
      )}
    </form>
  );
}

export function FormPengaturan() {
  const pengaturan = usePengaturan();
  return pengaturan && <IsiPengaturan awal={pengaturan} />;
}
