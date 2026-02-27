"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getBcp47 } from "@/lib/i18n";

interface UseSpeechRecognitionOptions {
  language: string;
  continuous?: boolean;
  onInterimTranscript?: (text: string) => void;
  onFinalTranscript?: (text: string) => void;
}

interface SpeechRecognitionResult {
  isListening: boolean;
  isSupported: boolean;
  start: () => void;
  stop: () => void;
  interimTranscript: string;
}

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export function useSpeechRecognition({
  language,
  continuous = false,
  onInterimTranscript,
  onFinalTranscript,
}: UseSpeechRecognitionOptions): SpeechRecognitionResult {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript("");
  }, []);

  const start = useCallback(() => {
    if (!isSupported) return;
    stop();

    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = getBcp47(language);
    recognition.continuous = continuous;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
      if (continuous && recognitionRef.current) {
        try {
          recognition.start();
        } catch {
          // already stopped
        }
      }
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          const transcript = result[0].transcript;
          onFinalTranscript?.(transcript);
          setInterimTranscript("");
        } else {
          interim += result[0].transcript;
        }
      }
      if (interim) {
        setInterimTranscript(interim);
        onInterimTranscript?.(interim);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== "aborted" && event.error !== "no-speech") {
        console.error("Speech recognition error:", event.error);
      }
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isSupported, language, continuous, onInterimTranscript, onFinalTranscript, stop]);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  useEffect(() => {
    if (isListening && recognitionRef.current) {
      stop();
      if (continuous) start();
    }
  }, [language]); // eslint-disable-line react-hooks/exhaustive-deps

  return { isListening, isSupported, start, stop, interimTranscript };
}
