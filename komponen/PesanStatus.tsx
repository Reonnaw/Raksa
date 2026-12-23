import type { ReactNode } from "react";
import { IkonStatus } from "./IkonStatus";

type JenisStatus = "baik" | "perhatian";

type PropsPesanStatus = {
  jenis: JenisStatus;
  children: ReactNode;
};

const GAYA: Record<JenisStatus, string> = {
  baik: "border-baik bg-baik-latar text-baik",
  perhatian: "border-perhatian bg-perhatian-latar text-perhatian",
};

export function PesanStatus({ jenis, children }: PropsPesanStatus) {
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-sedang border p-4 ${GAYA[jenis]}`}
    >
      <IkonStatus jenis={jenis} />
      <div>{children}</div>
    </div>
  );
}
