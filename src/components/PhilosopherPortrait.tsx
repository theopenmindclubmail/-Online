import {useEffect, useState} from 'react';
import type {Philosopher} from '../types/philosopher';

interface PhilosopherPortraitProps {
  philosopher: Philosopher;
  size?: 'compact' | 'card' | 'profile';
  className?: string;
}

function getEngravedAncientName(fullName: string): string {
  // Remove modern parenthetical notes and keep crisp classical inscription name
  const cleaned = fullName.replace(/\s*\([^)]*\)/g, '').trim();
  const words = cleaned.split(/\s+/);
  // Keep up to first 2-3 words so engraving fits cleanly on the marble stele
  const short = words.length > 3 ? words.slice(0, 3).join(' ') : cleaned;
  return short.toLocaleUpperCase('el-GR');
}

export function PhilosopherPortrait({
  philosopher,
  size = 'card',
  className = '',
}: PhilosopherPortraitProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [philosopher.slug, philosopher.statueImageUrl]);

  const sizeClasses =
    size === 'compact'
      ? 'w-20 h-20 rounded-full'
      : size === 'card'
        ? 'w-full aspect-square rounded-lg'
        : 'w-full aspect-square max-w-[260px] rounded-xl';

  const hasImage = Boolean(philosopher.statueImageUrl) && !imgError;
  const engravedName = getEngravedAncientName(philosopher.name);

  return (
    <div
      className={`relative overflow-hidden border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] shrink-0 ${sizeClasses} ${className}`}
    >
      {hasImage ? (
        <>
          <img
            src={philosopher.statueImageUrl}
            alt={`${philosopher.name} — ${philosopher.statueCaption}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover object-center transition-transform duration-300 ${
              philosopher.isAuthenticPortrait ? '' : 'sepia-[.08] contrast-[1.03]'
            }`}
          />
          {!philosopher.isAuthenticPortrait && size !== 'compact' && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1B1B18]/90 via-[#1B1B18]/55 to-transparent px-3 pt-8 pb-2.5 text-left">
              <p className="font-display font-bold uppercase tracking-[0.11em] text-xs sm:text-sm leading-tight text-[#ECE6D4] line-clamp-1">
                {engravedName}
              </p>
              <p className="text-[10px] font-medium text-[#D6D1C0] mt-0.5">
                Αρχειακή αναπαράσταση
              </p>
            </div>
          )}
        </>
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-between p-3 sm:p-4 text-center bg-gradient-to-b from-[#F4EFE2] via-[#ECE6D4] to-[#E2DAC3] dark:from-[#25241F] dark:via-[#201F1A] dark:to-[#1B1B18]"
          role="img"
          aria-label={`${philosopher.name} — Συμβολική αρχαιολογική αναπαράσταση`}
        >
          {/* Classical Stele Silhouette SVG fallback */}
          <svg
            viewBox="0 0 120 96"
            className={
              size === 'compact'
                ? 'w-11 h-11 mt-1'
                : size === 'card'
                  ? 'w-24 h-20 sm:w-28 sm:h-24 mt-2'
                  : 'w-28 h-24 sm:w-32 sm:h-28 mt-3'
            }
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M16 26 L60 10 L104 26 Z"
              stroke="#8A5A3B"
              strokeWidth="1.75"
              fill="#9D9D8C"
              fillOpacity="0.16"
            />
            <line x1="20" y1="30" x2="100" y2="30" stroke="#9D9D8C" strokeWidth="1.5" />
            <line x1="24" y1="30" x2="24" y2="86" stroke="#9D9D8C" strokeWidth="1.5" />
            <line x1="96" y1="30" x2="96" y2="86" stroke="#9D9D8C" strokeWidth="1.5" />
            <circle
              cx="60"
              cy="47"
              r="11"
              fill="#8A5A3B"
              fillOpacity="0.22"
              stroke="#8A5A3B"
              strokeWidth="1.6"
            />
            <path
              d="M41 78 C41 64 49 59 60 59 C71 59 79 64 79 78"
              fill="#9D9D8C"
              fillOpacity="0.26"
              stroke="#8A5A3B"
              strokeWidth="1.6"
            />
            <line x1="16" y1="86" x2="104" y2="86" stroke="#8A5A3B" strokeWidth="1.75" />
          </svg>

          {size !== 'compact' && (
            <div className="w-full space-y-1 pb-1">
              <p className="font-display font-bold uppercase tracking-[0.12em] text-sm sm:text-base leading-tight text-[#8A5A3B] dark:text-[#C59B6D] line-clamp-2">
                {engravedName}
              </p>
              <p className="text-[11px] font-medium text-[#5C5C50] dark:text-[#B5B2A2]">
                Συμβολική αρχαιολογική αναπαράσταση
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
