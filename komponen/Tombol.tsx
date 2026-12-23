import Link from "next/link";
import type { ComponentProps } from "react";

type Ragam = "utama" | "kedua";

type PropsTombol =
  | ({ ragam?: Ragam; href?: undefined } & ComponentProps<"button">)
  | ({ ragam?: Ragam } & ComponentProps<typeof Link>);

const GAYA_DASAR =
  "inline-flex min-h-14 items-center justify-center rounded-sedang border px-6 text-center font-bold disabled:cursor-not-allowed disabled:border-garis disabled:bg-lembut disabled:text-redup";

const GAYA_RAGAM: Record<Ragam, string> = {
  utama: "border-aksen bg-aksen text-kartu hover:bg-aksen-gelap",
  kedua: "border-aksen bg-kartu text-aksen hover:bg-lembut",
};

export function Tombol({ ragam = "utama", className = "", ...props }: PropsTombol) {
  const gaya = `${GAYA_DASAR} ${GAYA_RAGAM[ragam]} ${className}`;

  if (props.href !== undefined) {
    return <Link {...props} className={gaya} />;
  }
  return <button type="button" {...props} className={gaya} />;
}
