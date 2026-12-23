import type { Metadata } from "next";
import "@fontsource/atkinson-hyperlegible/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-700.css";
import { Navigasi } from "@/komponen/Navigasi";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "RAKSA", template: "%s | RAKSA" },
  description: "Latihan menjangkau dengan lengan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>
        <Navigasi />
        <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">{children}</main>
      </body>
    </html>
  );
}
