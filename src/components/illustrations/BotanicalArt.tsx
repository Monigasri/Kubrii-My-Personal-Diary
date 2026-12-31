import React from 'react';

interface ArtProps {
  className?: string;
  size?: number;
}

/** Minimal delicate wildflower emblem for sidebar & flourishes */
export const TinyFlowerIcon: React.FC<ArtProps> = ({ className, size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="2.2" fill="#E4D4EF" />
    <path d="M12 9.8C10.8 7 10.6 4.5 12 3.5c1.4 1 1.2 3.5 0 6.3Z" />
    <path d="M14.2 12c2.8-1.2 5.3-1.4 6.3 0-1 1.4-3.5 1.2-6.3 0Z" />
    <path d="M12 14.2c1.2 2.8 1.4 5.3 0 6.3-1.4-1-1.2-3.5 0-6.3Z" />
    <path d="M9.8 12C7 13.2 4.5 13.4 3.5 12c1-1.4 3.5-1.2 6.3 0Z" />
  </svg>
);

/** Subtle four-point sparkle star */
export const SparkleStar: React.FC<ArtProps> = ({ className, size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2.5C12.8 8.2 15.8 11.2 21.5 12C15.8 12.8 12.8 15.8 12 21.5C11.2 15.8 8.2 12.8 2.5 12C8.2 11.2 11.2 8.2 12 2.5Z" />
  </svg>
);

/** Hero editorial illustration: open journal with pressed lavender sprig & crescent */
export const HeroJournalIllustration: React.FC<ArtProps> = ({ className, size = 210 }) => (
  <svg
    width={size}
    height={size * 0.85}
    viewBox="0 0 240 204"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Soft circular backdrop halo */}
    <circle cx="122" cy="100" r="78" fill="#FFFEFC" stroke="#CBB1DC" strokeWidth="1.4" />
    <circle cx="122" cy="100" r="64" fill="none" stroke="#DCCCE5" strokeDasharray="3 5" strokeWidth="1.2" />

    {/* Little floating stars */}
    <path
      d="M52 54c.5 3.6 2.3 5.4 5.9 5.9-3.6.5-5.4 2.3-5.9 5.9-.5-3.6-2.3-5.4-5.9-5.9 3.6-.5 5.4-2.3 5.9-5.9Z"
      fill="#A987C0"
    />
    <path
      d="M192 66c.35 2.4 1.6 3.65 4 4-2.4.35-3.65 1.6-4 4-.35-2.4-1.6-3.65-4-4 2.4-.35 3.65-1.6 4-4Z"
      fill="#D7A7BC"
    />
    <circle cx="182" cy="146" r="2.8" fill="#A987C0" />
    <circle cx="62" cy="142" r="2.4" fill="#D7A7BC" />

    {/* Delicate moon arc top left */}
    <path
      d="M68 42a10 10 0 1 0 12 12 8 8 0 1 1-12-12Z"
      fill="#F0DDE5"
      stroke="#8B679F"
      strokeWidth="1.2"
    />

    {/* Open journal pages */}
    <g transform="translate(48, 86)">
      {/* Book cover base */}
      <path
        d="M4 18C4 14 7 11 11 11h126c4 0 7 3 7 7v56c0 4-3 7-7 7H11c-4 0-7-3-7-7V18Z"
        fill="#CBB1DC"
        stroke="#8B679F"
        strokeWidth="1.4"
      />
      {/* Left page */}
      <path
        d="M12 15c18-5 44-5 62 3v54c-18-8-44-8-62-3V15Z"
        fill="#FFFEFC"
        stroke="#A987C0"
        strokeWidth="1.2"
      />
      {/* Right page */}
      <path
        d="M136 15c-18-5-44-5-62 3v54c18-8 44-8 62-3V15Z"
        fill="#FFFEFC"
        stroke="#A987C0"
        strokeWidth="1.2"
      />
      {/* Spine shadow line */}
      <line x1="74" y1="18" x2="74" y2="72" stroke="#A987C0" strokeWidth="1.2" />

      {/* Subtle text lines on left page */}
      <line x1="24" y1="30" x2="58" y2="30" stroke="#CBB1DC" strokeWidth="1.9" strokeLinecap="round" />
      <line x1="24" y1="39" x2="62" y2="39" stroke="#DCCCE5" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="47" x2="54" y2="47" stroke="#DCCCE5" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="55" x2="60" y2="55" stroke="#DCCCE5" strokeWidth="1.5" strokeLinecap="round" />

      {/* Subtle ribbon bookmark */}
      <path d="M74 18v66l-5-4-5 4V18" fill="#F0DDE5" stroke="#B6839B" strokeWidth="1.1" />

      {/* Pressed lavender sprig resting on right page */}
      <path d="M104 60c2-15 6-26 11-36" stroke="#684B7B" strokeWidth="1.35" strokeLinecap="round" />
      <ellipse cx="111" cy="30" rx="2.7" ry="4.6" transform="rotate(20 111 30)" fill="#CBB1DC" stroke="#684B7B" strokeWidth="0.9" />
      <ellipse cx="116" cy="36" rx="2.5" ry="4.1" transform="rotate(50 116 36)" fill="#E4D4EF" stroke="#684B7B" strokeWidth="0.9" />
      <ellipse cx="105" cy="38" rx="2.6" ry="4.1" transform="rotate(-15 105 38)" fill="#CBB1DC" stroke="#684B7B" strokeWidth="0.9" />
      <ellipse cx="111" cy="45" rx="2.5" ry="4.1" transform="rotate(42 111 45)" fill="#F0DDE5" stroke="#8E6478" strokeWidth="0.9" />
      <ellipse cx="102" cy="47" rx="2.5" ry="3.9" transform="rotate(-24 102 47)" fill="#E4D4EF" stroke="#684B7B" strokeWidth="0.9" />
    </g>

    {/* Botanical leaf sprigs arching behind top of book */}
    <path d="M100 94C90 74 88 55 97 38" stroke="#8B679F" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M97 38c6 4 7 11 2 16-5-3-6-10-2-16Z" fill="#CBB1DC" stroke="#684B7B" strokeWidth="0.95" />
    <path d="M92 60c-7-2-12 2-12 7 6 2 11-1 12-7Z" fill="#F0DDE5" stroke="#A67A8E" strokeWidth="0.95" />
    <path d="M94 52c7-3 12 0 13 6-6 3-11 0-13-6Z" fill="#E4D4EF" stroke="#684B7B" strokeWidth="0.95" />
  </svg>
);

/** Empty state illustration: delicate notebook & single flower */
export const EmptyDiaryIllustration: React.FC<ArtProps> = ({ className, size = 136 }) => (
  <svg
    width={size}
    height={size * 0.8}
    viewBox="0 0 160 128"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <circle cx="80" cy="66" r="46" fill="#E4D4EF" stroke="#CBB1DC" strokeWidth="1.2" />
    {/* Soft notebook card */}
    <rect x="48" y="30" width="64" height="76" rx="10" fill="#FFFEFC" stroke="#A987C0" strokeWidth="1.4" />
    <rect x="48" y="30" width="12" height="76" rx="4" fill="#CBB1DC" stroke="#8B679F" strokeWidth="1.1" />
    {/* Faint lines */}
    <line x1="70" y1="50" x2="100" y2="50" stroke="#CBB1DC" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="70" y1="60" x2="96" y2="60" stroke="#DCCCE5" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="70" y1="69" x2="101" y2="69" stroke="#DCCCE5" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="70" y1="78" x2="90" y2="78" stroke="#DCCCE5" strokeWidth="1.5" strokeLinecap="round" />
    {/* Fountain pen feather outline */}
    <path d="M114 26c6 8 4 21-6 31l-12 12-4 1 1-4 12-12c5-5 11-17 9-28Z" fill="#F0DDE5" stroke="#8B679F" strokeWidth="1.2" />
    {/* Sparkles */}
    <path d="M32 42c.3 2 1.2 2.9 3.2 3.2-2 .3-2.9 1.2-3.2 3.2-.3-2-1.2-2.9-3.2-3.2 2-.3 2.9-1.2 3.2-3.2Z" fill="#8B679F" />
    <circle cx="128" cy="88" r="2.8" fill="#A987C0" />
  </svg>
);

/** Small botanical wreath / sprig for intro banner */
export const BannerSprigIllustration: React.FC<ArtProps> = ({ className, size = 34 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path d="M18 30C18 20 18 12 18 6" stroke="#684B7B" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M18 14c-5-2-8-6-7-10 4 1 7 5 7 10Z" fill="#CBB1DC" stroke="#684B7B" strokeWidth="1" />
    <path d="M18 14c5-2 8-6 7-10-4 1-7 5-7 10Z" fill="#F0DDE5" stroke="#8B679F" strokeWidth="1" />
    <path d="M18 22c-5-1-9-4-9-8 4 0 8 3 9 8Z" fill="#F0DDE5" stroke="#8B679F" strokeWidth="1" />
    <path d="M18 22c5-1 9-4 9-8-4 0-8 3-9 8Z" fill="#CBB1DC" stroke="#684B7B" strokeWidth="1" />
    <circle cx="18" cy="5.5" r="2.2" fill="#8B679F" />
  </svg>
);

/** Delicate sealed envelope art for Letters empty state */
export const EnvelopeIllustration: React.FC<ArtProps> = ({ className, size = 96 }) => (
  <svg
    width={size}
    height={size * 0.72}
    viewBox="0 0 112 80"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect x="14" y="14" width="84" height="54" rx="8" fill="#E4D4EF" stroke="#8B679F" strokeWidth="1.35" />
    <path d="M16 17l40 30 40-30" stroke="#8B679F" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 65l26-22M96 65L70 43" stroke="#A987C0" strokeWidth="1.15" strokeLinecap="round" />
    {/* Wax seal */}
    <circle cx="56" cy="46" r="10.5" fill="#F0DDE5" stroke="#684B7B" strokeWidth="1.25" />
    <circle cx="56" cy="46" r="5" fill="none" stroke="#8B679F" strokeWidth="1" />
  </svg>
);

/** Minimal delicate keepsake sprig for sidebar footer */
export const PressedStemArt: React.FC<ArtProps> = ({ className, size = 38 }) => (
  <svg
    width={size}
    height={size * 0.65}
    viewBox="0 0 48 30"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path d="M8 22C18 19 29 14 40 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <ellipse cx="20" cy="14" rx="3.1" ry="5" transform="rotate(-32 20 14)" fill="#CBB1DC" stroke="currentColor" strokeWidth="0.9" />
    <ellipse cx="28" cy="19" rx="2.9" ry="4.6" transform="rotate(48 28 19)" fill="#F0DDE5" stroke="currentColor" strokeWidth="0.9" />
    <ellipse cx="32" cy="9" rx="2.7" ry="4.2" transform="rotate(-20 32 9)" fill="#E4D4EF" stroke="currentColor" strokeWidth="0.9" />
    <circle cx="41" cy="6.5" r="2.2" fill="#8B679F" />
  </svg>
);

/** Subtle botanical mark inside collection empty covers */
export const CollectionMotif: React.FC<{ variant: 'lavender' | 'blush' | 'ivory' | 'stars' }> = ({
  variant,
}) => {
  if (variant === 'blush') {
    return (
      <svg width="68" height="68" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="#FFFEFC" stroke="#D2AEBF" strokeWidth="1.35" />
        <path d="M32 44c0-10 0-18 0-24" stroke="#684B7B" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="32" cy="20" r="4.8" fill="#F0DDE5" stroke="#8B679F" strokeWidth="1.1" />
        <path d="M32 32c-6-2-9-6-9-10 5 1 9 4 9 10ZM32 32c6-2 9-6 9-10-5 1-9 4-9 10Z" fill="#F0DDE5" stroke="#8B679F" strokeWidth="1.1" />
      </svg>
    );
  }
  if (variant === 'ivory') {
    return (
      <svg width="68" height="68" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="#FFFEFC" stroke="#A987C0" strokeWidth="1.35" />
        <rect x="21" y="19" width="22" height="26" rx="4" fill="#E4D4EF" stroke="#684B7B" strokeWidth="1.15" />
        <line x1="26" y1="27" x2="38" y2="27" stroke="#8B679F" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="26" y1="33" x2="36" y2="33" stroke="#8B679F" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="26" y1="39" x2="33" y2="39" stroke="#8B679F" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === 'stars') {
    return (
      <svg width="68" height="68" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="#FFFEFC" stroke="#A987C0" strokeWidth="1.35" />
        <path d="M30 19a11 11 0 1 0 13 13 8.5 8.5 0 1 1-13-13Z" fill="#CBB1DC" stroke="#684B7B" strokeWidth="1.15" />
        <path d="M40 20c.3 2 1.2 2.9 3.2 3.2-2 .3-2.9 1.2-3.2 3.2-.3-2-1.2-2.9-3.2-3.2 2-.3 2.9-1.2 3.2-3.2Z" fill="#8B679F" />
      </svg>
    );
  }
  return (
    <svg width="68" height="68" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="#FFFEFC" stroke="#A987C0" strokeWidth="1.35" />
      <path d="M32 45C32 34 32 25 32 18" stroke="#684B7B" strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx="32" cy="18" rx="3.1" ry="4.6" fill="#CBB1DC" stroke="#684B7B" strokeWidth="1" />
      <ellipse cx="26" cy="25" rx="2.7" ry="4.1" transform="rotate(-35 26 25)" fill="#E4D4EF" stroke="#684B7B" strokeWidth="1" />
      <ellipse cx="38" cy="25" rx="2.7" ry="4.1" transform="rotate(35 38 25)" fill="#CBB1DC" stroke="#684B7B" strokeWidth="1" />
      <ellipse cx="26" cy="34" rx="2.7" ry="4.1" transform="rotate(-40 26 34)" fill="#F0DDE5" stroke="#8B679F" strokeWidth="1" />
      <ellipse cx="38" cy="34" rx="2.7" ry="4.1" transform="rotate(40 38 34)" fill="#E4D4EF" stroke="#684B7B" strokeWidth="1" />
    </svg>
  );
};
