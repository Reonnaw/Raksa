const HURUF_LABEL = "fill-teks text-[2.2px]";

/** Satuan gambar adalah cm dari titik awal, sama seperti area latihan. */
export function KipasContoh() {
  return (
    <svg
      role="img"
      aria-label="Contoh latihan: kursor bergerak dari titik awal di bawah menuju lingkaran target."
      viewBox="-24 -28 48 35"
      className="w-full rounded-besar border border-garis bg-kartu"
    >
      <path d="M0 0L-21.3 -14.9A26 26 0 0 1 21.3 -14.9Z" className="fill-lembut" />
      <path
        d="M-8.2 -5.7A10 10 0 0 1 8.2 -5.7M-16.4 -11.5A20 20 0 0 1 16.4 -11.5"
        className="fill-none stroke-garis"
        strokeWidth="0.15"
      />
      <circle r="2.5" className="fill-kartu stroke-tepi" strokeWidth="0.3" />
      <circle cx="7" cy="-17" r="3.2" className="fill-target stroke-target-tepi" strokeWidth="0.35" />
      <path
        d="M0 0C0.6 -4.5 2.4 -8.6 4.8 -12"
        className="fill-none stroke-tepi"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <circle cx="4.8" cy="-12" r="1" className="fill-aksen stroke-kartu" strokeWidth="0.3" />
      <text x="0" y="5.4" textAnchor="middle" className={HURUF_LABEL}>
        Titik awal
      </text>
      <text x="7" y="-21.6" textAnchor="middle" className={HURUF_LABEL}>
        Target
      </text>
    </svg>
  );
}
