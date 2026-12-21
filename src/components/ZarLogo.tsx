import React from 'react';

interface ZarLogoIconProps {
  size?: number;
  className?: string;
}

/**
 * Exact ZarMusic icon matching the 21-screen mockup:
 * Dark liquid-glass rounded square, neon-green/cyan/purple glowing border,
 * gradient Z, soundwave bars on left/center, music note top-right, white play triangle bottom-center.
 */
export const ZarLogoIcon: React.FC<ZarLogoIconProps> = ({ size = 44, className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="ZarMusic Logo"
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#121826" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#090b14" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#19102e" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id={`border-${uid}`} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#65ff4a" />
          <stop offset="48%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
        <linearGradient id={`zgrad-${uid}`} x1="26" y1="22" x2="94" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#65ff4a" />
          <stop offset="52%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
        <filter id={`glow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer dark glass rounded box with glowing gradient rim */}
      <rect x="6" y="6" width="108" height="108" rx="28" fill={`url(#bg-${uid})`} stroke={`url(#border-${uid})`} strokeWidth="4" />
      <rect x="13" y="13" width="94" height="94" rx="22" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

      {/* Subtle top liquid gloss */}
      <path d="M26 24 C42 16 78 16 94 24" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" strokeLinecap="round" />

      {/* Bold Z with neon green -> purple gradient */}
      <path
        d="M32 30 H82 L44 82 H88"
        stroke={`url(#zgrad-${uid})`}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#glow-${uid})`}
      />

      {/* Left/center white-neon soundwave bars */}
      <g stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round">
        <line x1="20" y1="54" x2="20" y2="66" opacity="0.7" />
        <line x1="27" y1="44" x2="27" y2="76" stroke="#65ff4a" />
        <line x1="34" y1="36" x2="34" y2="82" />
        <line x1="41" y1="48" x2="41" y2="70" stroke="#65ff4a" />
      </g>

      {/* Music note top right */}
      <g fill="#e9d5ff" transform="translate(80 18) scale(0.85)">
        <path d="M12 2V18.5C11 17.8 9.6 17.5 8 17.9C5.5 18.5 3.8 20.6 4.2 22.8C4.6 24.9 7 26.2 9.6 25.6C11.9 25.1 13.5 23.3 13.5 21.4V7.5L21 5.5V15.5C20 14.8 18.6 14.5 17 14.9C14.5 15.5 12.8 17.6 13.2 19.8" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <circle cx="9" cy="22" r="3.4" fill="#65ff4a" />
      </g>

      {/* Bottom center white play triangle */}
      <path d="M55 88 L71 96 L55 104 Z" fill="#ffffff" />
    </svg>
  );
};

interface ZarWordmarkProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const ZarWordmark: React.FC<ZarWordmarkProps> = ({ size = 'md', showTagline = false }) => {
  const textCls =
    size === 'lg' ? 'text-3xl sm:text-4xl' : size === 'sm' ? 'text-lg' : 'text-2xl';
  const iconSz = size === 'lg' ? 52 : size === 'sm' ? 30 : 40;

  return (
    <div className="inline-flex items-center gap-3">
      <ZarLogoIcon size={iconSz} />
      <div className="flex flex-col leading-none">
        <div className={`font-display font-extrabold tracking-tight ${textCls} flex items-center`}>
          <span className="text-white">Zar</span>
          <span className="zar-text-grad">Music</span>
        </div>
        {showTagline && (
          <div className="mt-1.5 text-[11px] sm:text-xs font-medium tracking-wide whitespace-nowrap">
            <span className="text-[#65ff4a]">Gratis</span>
            <span className="text-white/40 mx-1.5">•</span>
            <span className="text-white/90">Tanpa Iklan</span>
            <span className="text-white/40 mx-1.5">•</span>
            <span className="text-[#f472b6]">Tanpa API Key</span>
          </div>
        )}
      </div>
    </div>
  );
};
