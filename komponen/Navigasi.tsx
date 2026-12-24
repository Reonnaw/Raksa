"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import logo from "@/app/icon.svg";

const DAFTAR_HALAMAN = [
  { href: "/", nama: "Beranda" },
  { href: "/kalibrasi", nama: "Atur posisi" },
  { href: "/latihan", nama: "Latihan" },
  { href: "/riwayat", nama: "Riwayat" },
  { href: "/pengaturan", nama: "Pengaturan" },
] as const;

export function Navigasi() {
  const jalurAktif = usePathname();

  return (
    <header className="z-20 border-b border-garis bg-kartu lg:sticky lg:top-0">
      <nav
        aria-label="Menu utama"
        className="mx-auto flex max-w-7xl items-start justify-between gap-x-4 px-4 lg:px-8"
      >
        <Link href="/" className="flex min-h-14 shrink-0 items-center gap-3 lg:min-h-18">
          <Image src={logo} alt="RAKSA" loading="eager" className="size-10 lg:size-11" />
          <span aria-hidden className="hidden text-2xl font-bold sm:inline">
            RAKSA
          </span>
        </Link>
        <ul className="flex flex-1 flex-wrap gap-x-3 sm:gap-x-5 md:flex-none lg:gap-x-8">
          {DAFTAR_HALAMAN.map(({ href, nama }) => {
            const aktif = jalurAktif === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={aktif ? "page" : undefined}
                  className={`flex min-h-14 items-center border-b-4 lg:min-h-18 ${
                    aktif
                      ? "border-aksen font-bold text-aksen"
                      : "border-transparent text-teks hover:border-garis"
                  }`}
                >
                  {nama}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
