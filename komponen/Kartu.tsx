import type { ReactNode } from "react";

type PropsKartu = {
  judul: string;
  children: ReactNode;
};

export function Kartu({ judul, children }: PropsKartu) {
  return (
    <section className="rounded-besar border border-garis bg-kartu p-5">
      <h2 className="mb-3">{judul}</h2>
      {children}
    </section>
  );
}
