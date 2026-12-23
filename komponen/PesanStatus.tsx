import type { ReactNode } from "react";

type JenisStatus = "baik" | "perhatian";

type PropsPesanStatus = {
  jenis: JenisStatus;
  children: ReactNode;
};

const TAMPILAN: Record<JenisStatus, { gaya: string; jalurIkon: string }> = {
  baik: {
    gaya: "border-baik bg-baik-latar text-baik",
    jalurIkon: "M7 12.5l3.5 3.5L17 9",
  },
  perhatian: {
    gaya: "border-perhatian bg-perhatian-latar text-perhatian",
    jalurIkon: "M12 7v6M12 16.5v.5",
  },
};

export function PesanStatus({ jenis, children }: PropsPesanStatus) {
  const { gaya, jalurIkon } = TAMPILAN[jenis];

  return (
    <div role="status" className={`flex items-start gap-3 rounded-sedang border p-4 ${gaya}`}>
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
        <path d={jalurIkon} />
      </svg>
      <div>{children}</div>
    </div>
  );
}
