import { Kartu } from "@/komponen/Kartu";
import { LatihanTerakhir } from "@/komponen/LatihanTerakhir";
import { PesanStatus } from "@/komponen/PesanStatus";
import { Tombol } from "@/komponen/Tombol";

export default function Beranda() {
  return (
    <>
      <h1>Latihan menjangkau dengan lengan</h1>
      <Kartu judul="Sebelum mulai">
        <ol className="mb-5 list-decimal space-y-2 pl-6">
          <li>Duduk tegak di depan meja.</li>
          <li>Atur posisi awal bersama pendamping.</li>
          <li>Gerakkan perlahan ke lingkaran target.</li>
        </ol>
        <Tombol href="/kalibrasi">Atur posisi awal</Tombol>
      </Kartu>
      <PesanStatus jenis="perhatian">
        Berhenti dan beri tahu pendamping jika terasa nyeri atau pusing.
      </PesanStatus>
      <LatihanTerakhir />
    </>
  );
}
