import { LEVEL_TERTINGGI } from "@/lib/level";

const LEBAR_ANAK_TANGGA = 8;
const JARAK_ANAK_TANGGA = 12;
const TINGGI_TERENDAH = 8;
const TAMBAHAN_TINGGI = 4;
const LEBAR = LEVEL_TERTINGGI * JARAK_ANAK_TANGGA - (JARAK_ANAK_TANGGA - LEBAR_ANAK_TANGGA);
const TINGGI = TINGGI_TERENDAH + (LEVEL_TERTINGGI - 1) * TAMBAHAN_TINGGI;

type PropsTanggaLevel = {
  level: number;
  /** Diisi saat level baru saja berubah, supaya anak tangga yang baru terlihat beda. */
  levelSebelumnya?: number;
  className: string;
};

export function TanggaLevel({ level, levelSebelumnya = level, className }: PropsTanggaLevel) {
  const pilihWarna = (anakTangga: number) => {
    if (anakTangga > level) return "fill-garis";
    return anakTangga > levelSebelumnya ? "fill-baik" : "fill-teks";
  };

  return (
    <svg
      role="img"
      aria-label={`Level ${level} dari ${LEVEL_TERTINGGI}`}
      viewBox={`0 0 ${LEBAR} ${TINGGI}`}
      className={className}
    >
      {Array.from({ length: LEVEL_TERTINGGI }, (_, urutan) => {
        const tinggi = TINGGI_TERENDAH + urutan * TAMBAHAN_TINGGI;
        return (
          <rect
            key={urutan}
            x={urutan * JARAK_ANAK_TANGGA}
            y={TINGGI - tinggi}
            width={LEBAR_ANAK_TANGGA}
            height={tinggi}
            className={pilihWarna(urutan + 1)}
          />
        );
      })}
    </svg>
  );
}
