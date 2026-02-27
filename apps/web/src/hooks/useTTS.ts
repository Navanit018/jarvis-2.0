"use client";

import { useCallback, useEffect, useRef } from "react";

interface UseTTSOptions {
  language: string;
  bcp47: string;
}

interface UseTTSResult {
  speak: (text: string) => void;
  stop: () => void;
  isSupported: boolean;
}

export function useTTS({ bcp47 }: UseTTSOptions): UseTTSResult {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const isSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  const getVoice = useCallback(
    (bcp47Code: string): SpeechSynthesisVoice | null => {
      if (!isSupported) return null;
      const voices = window.speechSynthesis.getVoices();
      // Exact match
      let voice = voices.find((v) => v.lang === bcp47Code);
      if (voice) return voice;
      // Prefix match (e.g., "en" for "en-US")
      const prefix = bcp47Code.split("-")[0];
      voice = voices.find((v) => v.lang.startsWith(prefix));
      return voice || null;
    },
    [isSupported]
  );

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
  }, [isSupported]);

  const speak = useCallback(
    (text: string) => {
      if (!isSupported || !text) return;
      stop();

      const loadAndSpeak = () => {
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = getVoice(bcp47);
        if (voice) utterance.voice = voice;
        utterance.lang = bcp47;
        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      };

      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = loadAndSpeak;
      } else {
        loadAndSpeak();
      }
    },
    [isSupported, bcp47, getVoice, stop]
  );

  useEffect(() => {
    return () => {
      if (isSupported) window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  return { speak, stop, isSupported };
}
