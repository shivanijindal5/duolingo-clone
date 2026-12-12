"use client";

import React from "react";

type Variant = "primary" | "secondary" | "danger" | "gold" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-duo-green text-white border-duo-greenDark hover:brightness-105 disabled:bg-duo-gray disabled:border-duo-grayDark disabled:text-duo-grayDark",
  secondary:
    "bg-duo-blue text-white border-duo-blueDark hover:brightness-105 disabled:bg-duo-gray disabled:border-duo-grayDark disabled:text-duo-grayDark",
  danger:
    "bg-duo-red text-white border-duo-redDark hover:brightness-105",
  gold:
    "bg-duo-gold text-amber-950 border-duo-goldDark hover:brightness-105",
  outline:
    "bg-white dark:bg-[#1B2B32] text-duo-ink dark:text-slate-100 border-duo-gray dark:border-slate-700 border-2 border-b-4 hover:bg-slate-50 dark:hover:bg-slate-800",
  ghost:
    "bg-transparent border-transparent text-duo-muted hover:bg-slate-100 dark:hover:bg-slate-800 border-b-0",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs rounded-xl",
  md: "px-5 py-2.5 text-sm rounded-2xl",
  lg: "px-7 py-3.5 text-base rounded-2xl",
};

export function Button3D({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  children,
  disabled,
  ...props
}: Button3DProps) {
  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-extrabold uppercase tracking-wider border-b-4 transition-all duration-100 select-none ${
        !disabled ? "active:translate-y-[2px] active:border-b-2 cursor-pointer" : "cursor-not-allowed"
      } ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
