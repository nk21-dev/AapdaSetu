/**
 * Ultra-lightweight inline SVG civic arch silhouette and first-aid rescue shield (< 2 KB).
 */
export function CivicRescueEmblem() {
  return (
    <svg
      viewBox="0 0 180 140"
      className="h-32 w-40 shrink-0 text-[#0F766E] dark:text-[#14B8A6]"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="90" cy="70" r="58" className="fill-[#D7ECE8] dark:fill-[#0F2426]" />
      <path
        d="M36 112H144M48 112V68C48 52 67 42 90 42C113 42 132 52 132 68V112"
        className="stroke-[#94A3B8] dark:stroke-[#334155]"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M66 112V76C66 64 76 56 90 56C104 56 114 64 114 76V112"
        className="fill-white/80 stroke-[#0F766E] dark:fill-[#0F1722] dark:stroke-[#14B8A6]"
        strokeWidth="2.2"
      />
      <path
        d="M90 66L108 73V87C108 98 100 107 90 111C80 107 72 98 72 87V73L90 66Z"
        className="fill-[#0F766E] dark:fill-[#0D9488]"
      />
      <path d="M90 79V95M82 87H98" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
