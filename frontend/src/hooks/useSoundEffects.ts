"use client";

import { useCallback, useRef } from "react";
import { useUserStore } from "@/store/userStore";

export function useSoundEffects() {
  const soundEnabled = useUserStore((s) => s.user?.settings.sound_enabled ?? true);
  const ctxRef = useRef<AudioContext | null>(null);

  const getContext = () => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) ctxRef.current = new AudioCtx();
    }
    return ctxRef.current;
  };

  const playTone = useCallback(
    (freqs: number[], duration = 0.12, type: OscillatorType = "sine") => {
      if (!soundEnabled) return;
      const ctx = getContext();
      if (!ctx) return;

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.08;
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      });
    },
    [soundEnabled]
  );

  const playCorrect = useCallback(() => playTone([523.25, 659.25], 0.14, "triangle"), [playTone]);
  const playWrong = useCallback(() => playTone([220, 175], 0.18, "sawtooth"), [playTone]);
  const playComplete = useCallback(
    () => playTone([523.25, 659.25, 783.99, 1046.5], 0.18, "triangle"),
    [playTone]
  );

  return { playCorrect, playWrong, playComplete };
}
