"use client";

import { useCallback } from "react";

export function useSpeech() {
  const speak = useCallback((text: string, lang = "es-ES") => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  }, []);

  return { speak };
}
