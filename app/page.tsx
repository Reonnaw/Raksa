import { AdeganLatihan } from "@/komponen/AdeganLatihan";
import { LatihanTerakhir } from "@/komponen/LatihanTerakhir";
import { PesanStatus } from "@/komponen/PesanStatus";
import { TombolMulai } from "@/komponen/TombolMulai";

export default function Beranda() {
  return (
    <div className="space-y-12">
      <div className="grid items-center gap-8 lg:grid-cols-[4fr_5fr] lg:gap-14">
        <div>
          <h1 className="mb-4 lg:text-5xl">Latihan menjangkau dengan lengan</h1>
          <p className="mb-8 max-w-[36ch] text-xl">
            Gerakkan kursor dari titik awal ke lingkaran target. Perlahan saja, dengan badan tegak.
          </p>
          <div className="flex flex-wrap gap-3">
            <TombolMulai />
          </div>
        </div>
        <AdeganLatihan />
      </div>
      <div className="grid items-start gap-6 border-t border-garis pt-8 lg:grid-cols-[4fr_5fr] lg:gap-14">
        <div>
          <h2 className="mb-3">Sebelum mulai</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Duduk tegak di depan meja.</li>
            <li>Minta pendamping berada di dekatmu.</li>
          </ul>
        </div>
        <PesanStatus jenis="perhatian">
          Berhenti dan beri tahu pendamping jika terasa nyeri atau pusing.
        </PesanStatus>
      </div>
      <LatihanTerakhir />
    </div>
  );
}
