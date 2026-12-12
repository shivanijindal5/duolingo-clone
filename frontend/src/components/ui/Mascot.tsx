"use client";

interface MascotProps {
  mood?: "happy" | "cheering" | "sad";
  size?: number;
  className?: string;
}

/** Original owl-inspired SVG mascot with playful feather tufts and expressions. */
export function Mascot({ mood = "happy", size = 72, className = "" }: MascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Owl mascot"
    >
      {/* Ear tufts */}
      <path d="M22 30 L14 14 L34 22 Z" fill="#46A302" />
      <path d="M78 30 L86 14 L66 22 Z" fill="#46A302" />
      {/* Body */}
      <rect x="16" y="18" width="68" height="68" rx="32" fill="#58CC02" />
      {/* Belly */}
      <ellipse cx="50" cy="68" rx="22" ry="15" fill="#89E219" />
      {/* Eye circles */}
      <circle cx="36" cy="44" r="14" fill="white" />
      <circle cx="64" cy="44" r="14" fill="white" />
      {/* Pupils */}
      {mood === "sad" ? (
        <>
          <circle cx="36" cy="47" r="6" fill="#2B2B2B" />
          <circle cx="64" cy="47" r="6" fill="#2B2B2B" />
          <path d="M26 36 L44 40" stroke="#46A302" strokeWidth="3" strokeLinecap="round" />
          <path d="M74 36 L56 40" stroke="#46A302" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="38" cy="44" r="6.5" fill="#2B2B2B" />
          <circle cx="62" cy="44" r="6.5" fill="#2B2B2B" />
          <circle cx="40" cy="41.5" r="2" fill="white" />
          <circle cx="64" cy="41.5" r="2" fill="white" />
        </>
      )}
      {/* Beak */}
      <path d="M44 52 L56 52 L50 61 Z" fill="#FFC800" />
      {/* Cheering wings */}
      {mood === "cheering" ? (
        <>
          <ellipse cx="12" cy="48" rx="7" ry="14" transform="rotate(-25 12 48)" fill="#46A302" />
          <ellipse cx="88" cy="48" rx="7" ry="14" transform="rotate(25 88 48)" fill="#46A302" />
        </>
      ) : (
        <>
          <ellipse cx="14" cy="58" rx="6" ry="13" fill="#46A302" />
          <ellipse cx="86" cy="58" rx="6" ry="13" fill="#46A302" />
        </>
      )}
      {/* Feet */}
      <rect x="33" y="83" width="12" height="6" rx="3" fill="#FFC800" />
      <rect x="55" y="83" width="12" height="6" rx="3" fill="#FFC800" />
    </svg>
  );
}
