interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export default function Logo({ size = 'md' }: LogoProps) {
  const dims = size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const titleSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${dims} relative rounded-2xl bg-blue-800 shadow-md shadow-blue-800/25 flex items-center justify-center overflow-hidden shrink-0`}
      >
        <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
          {/* basket */}
          <path
            d="M12 21h24l-2.5 13a3 3 0 0 1-3 2.5H17.5a3 3 0 0 1-3-2.5L12 21Z"
            fill="white"
            opacity="0.95"
          />
          <path d="M8 21h32" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M16 21c0-6 3.5-10 8-10s8 4 8 10"
            stroke="#FFB000"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M19 25.5l1.5 7M24 25.5v7M29 25.5l-1.5 7" stroke="#1746A2" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        {/* orange T badge */}
        <span className="absolute -bottom-1 -left-1 w-5 h-5 rounded-full bg-amberish-500 text-white text-[11px] font-extrabold flex items-center justify-center border-2 border-white">
          T
        </span>
      </div>
      <div className="leading-none">
        <div className={`${titleSize} font-extrabold text-blue-900`}>تامارکا</div>
        <div className="text-[10px] font-semibold tracking-[0.25em] text-amberish-600 mt-1" dir="ltr">
          TAMARKA
        </div>
      </div>
    </div>
  );
}
