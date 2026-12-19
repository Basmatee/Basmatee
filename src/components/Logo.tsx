export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="بصمتي">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b3df0" />
          <stop offset="1" stopColor="#5b21b6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#lg)" />
      <g fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round">
        <path d="M17 29c0-9 6-15 15-15 4 0 7 1 9.5 3" />
        <path d="M23 49c-1-5-1-9-1-14 0-6 4-10 10-10s10 4 10 10c0 6 1 10 3 14" />
        <path d="M28.5 53c-1-5-2-9-2-14 0-3 2-6 5.500-6s5.500 3 5.500 6c0 4 1 8 2 11" />
        <path d="M32 40c0 5 1 8 2 11" />
      </g>
      <circle cx="51" cy="13" r="5" fill="#f59e0b" />
    </svg>
  );
}

export function LogoFull() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-tight">
        <span className="block text-xl font-extrabold text-violet-800">بصمتي</span>
        <span className="block text-[11px] font-semibold text-slate-500">تابع لمطبعة الفرح</span>
      </span>
    </span>
  );
}
