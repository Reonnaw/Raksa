const JALUR_IKON = {
  baik: "M7 12.5l3.5 3.5L17 9",
  perhatian: "M12 7v6M12 16.5v.5",
  kosong: "M8 12h8",
  sekarang: "M12 12h.01",
  nanti: "",
};

export type JenisIkon = keyof typeof JALUR_IKON;

export function IkonStatus({ jenis }: { jenis: JenisIkon }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="mt-0.5 size-6 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d={JALUR_IKON[jenis]} strokeWidth={jenis === "sekarang" ? 9 : 2} />
    </svg>
  );
}
