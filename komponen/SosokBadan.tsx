import { SUDUT_BADAN_CONDONG_DERAJAT, SUDUT_DUDUK_TEGAK_DERAJAT } from "@/lib/sumber-simulasi";

/** Orang duduk dari samping. Badannya miring sebesar sudut yang sedang disimulasikan. */
export function SosokBadan({ condong }: { condong: boolean }) {
  const sudut = condong ? SUDUT_BADAN_CONDONG_DERAJAT : SUDUT_DUDUK_TEGAK_DERAJAT;

  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-14 shrink-0">
      <path
        d="M7 34.5H25M16 35V45M10 45.5H22"
        className="fill-none stroke-garis"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M16 30H30V44H35"
        className="fill-none stroke-tepi"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g
        className={`transition-transform duration-300 ${condong ? "text-perhatian" : "text-baik"}`}
        style={{ transform: `rotate(${sudut}deg)`, transformOrigin: "16px 30px" }}
      >
        <path d="M16 29V17" className="stroke-current" strokeWidth="8" strokeLinecap="round" />
        <circle cx="16" cy="6" r="5" className="fill-current" />
      </g>
    </svg>
  );
}
