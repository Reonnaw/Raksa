"use client";

import { useEffect, useState } from "react";
import { mulaiSumberAlat, TULISAN_STATUS_ALAT, type StatusAlat } from "@/lib/sumber-alat";
import { PesanStatus } from "./PesanStatus";

const abaikan = () => {};

/** Menyambung selama tampil, supaya alat bisa dicek sebelum latihan. */
export function PeriksaAlat() {
  const [status, setStatus] = useState<StatusAlat>("menyambung");

  useEffect(
    () => mulaiSumberAlat({ terimaSampel: abaikan, gantiStatus: setStatus, saatPutus: abaikan }),
    [],
  );

  return (
    <PesanStatus jenis={status === "aktif" ? "baik" : "perhatian"}>
      {TULISAN_STATUS_ALAT[status]}
    </PesanStatus>
  );
}
