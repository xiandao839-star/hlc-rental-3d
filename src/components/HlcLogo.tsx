import React from 'react';

interface HlcLogoProps {
  className?: string;
  showSubtext?: boolean;
}

export const HlcLogo: React.FC<HlcLogoProps> = ({ className = '', showSubtext = true }) => {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Stylized HLC Mark */}
      <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-[#0B192C] border border-[#0EA5E9]/35 shadow-[0_0_20px_rgba(0,102,255,0.28)] overflow-hidden">
        <svg
          viewBox="0 0 64 48"
          className="w-9 h-7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="HLC Rental Logo"
        >
          {/* H */}
          <path
            d="M6 8H13V20H21V8H28V40H21V26H13V40H6V8Z"
            fill="#0066FF"
          />
          {/* Stylized L in Red-Orange (#EF4444) with Boom-Lift diagonal angle */}
          <path
            d="M31 8H38V33H49L46 40H31V8Z"
            fill="#EF4444"
          />
          {/* C in Cyber Blue */}
          <path
            d="M59 15.5C56.8 13.5 54 13 51.8 14.5C49.5 16 48.5 19.5 48.5 24C48.5 28.5 49.5 32 51.8 33.5C54 35 56.8 34.5 59 32.5V39.2C56.2 40.6 52.5 40.8 49.3 39.2C44.5 36.8 42 31.2 42 24C42 16.8 44.5 11.2 49.3 8.8C52.5 7.2 56.2 7.4 59 8.8V15.5Z"
            fill="#0EA5E9"
          />
          {/* Safety Yellow Hydraulic Accent Bar */}
          <rect x="6" y="42.5" width="52" height="2.5" rx="1.25" fill="#F59E0B" />
        </svg>
      </div>

      {/* Brand Wordmark */}
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl font-extrabold tracking-tight text-white">
            H<span className="text-[#EF4444]">L</span>C
          </span>
          <span className="text-sm font-bold tracking-[0.22em] text-[#0EA5E9]">RENTAL</span>
        </div>
        {showSubtext && (
          <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase mt-0.5">
            ĐIỆN CƠ HLC · EST 2019
          </span>
        )}
      </div>
    </div>
  );
};
