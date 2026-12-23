"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const DAFTAR_HALAMAN = [
  { href: "/", nama: "Beranda" },
  { href: "/kalibrasi", nama: "Atur posisi" },
  { href: "/latihan", nama: "Latihan" },
] as const;

export function Navigasi() {
  const jalurAktif = usePathname();

  return (
    <header className="border-b border-garis bg-kartu">
      <nav
        aria-label="Menu utama"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4"
      >
        <span className="w-full pt-2 text-2xl font-bold sm:w-auto sm:pt-0">RAKSA</span>
        <ul className="flex flex-wrap gap-x-5">
          {DAFTAR_HALAMAN.map(({ href, nama }) => {
            const aktif = jalurAktif === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={aktif ? "page" : undefined}
                  className={`flex min-h-14 items-center border-b-4 ${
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
