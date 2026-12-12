"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onClose) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1B2B32] border-2 border-duo-gray dark:border-slate-700 p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute right-4 top-4 text-duo-muted hover:text-duo-ink dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        {title && (
          <h2 className="text-xl font-extrabold text-duo-ink dark:text-white mb-3 pr-6">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
