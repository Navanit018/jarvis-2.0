"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTTS } from "@/hooks/useTTS";
import { getLabels, getBcp47 } from "@/lib/i18n";
import { setUserLanguage } from "@/lib/api";
import { Message, WSMessage, WSConfig } from "@/types";
import { Transcript } from "./Transcript";
import { MicButton } from "./MicButton";
import { LanguageSelector } from "./LanguageSelector";

interface VoiceAssistantProps {
  token: string;
  initialLanguage: string;
}

export function VoiceAssistant({ token, initialLanguage }: VoiceAssistantProps) {
  const [language, setLanguage] = useState(initialLanguage);
  const [bcp47, setBcp47] = useState(getBcp47(initialLanguage));
  const [messages, setMessages] = useState<Message[]>([]);
  const [streamingContent, setStreamingContent] = useState("");
  const [micMode, setMicMode] = useState<"ptt" | "continuous">("ptt");
  const [textInput, setTextInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const labels = getLabels(language);

  const addMessage = useCallback((role: Message["role"], content: string) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), role, content, timestamp: new Date() },
    ]);
  }, []);

  const onWSMessage = useCallback(
    (msg: WSMessage) => {
      if (msg.type === "token") {
        setStreamingContent((prev) => prev + msg.content);
        setIsThinking(false);
      } else if (msg.type === "tool") {
        addMessage("system", `🔧 Tool: ${msg.name}`);
      } else if (msg.type === "end") {
        setStreamingContent((prev) => {
          if (prev) {
            addMessage("assistant", prev);
            tts.speak(prev);
          }
          return "";
        });
        setIsThinking(false);
      } else if (msg.type === "error") {
        addMessage("system", `❌ ${msg.content}`);
        setIsThinking(false);
      }
    },
    [addMessage] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const onWSConfig = useCallback((config: WSConfig) => {
    setLanguage(config.language);
    setBcp47(config.bcp47);
  }, []);

  const { sendMessage, setLanguage: wsSetLanguage, status } = useWebSocket({
    token,
    onMessage: onWSMessage,
    onConfig: onWSConfig,
  });

  const tts = useTTS({ language, bcp47 });

  const handleSendMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      addMessage("user", text);
      setIsThinking(true);
      sendMessage(text, language);
    },
    [addMessage, sendMessage, language]
  );

  const onFinalTranscript = useCallback(
    (text: string) => {
      handleSendMessage(text);
    },
    [handleSendMessage]
  );

  const { isListening, isSupported, start, stop, interimTranscript } =
    useSpeechRecognition({
      language,
      continuous: micMode === "continuous",
      onFinalTranscript,
    });

  const handleLanguageChange = useCallback(
    async (newLang: string) => {
      setLanguage(newLang);
      setBcp47(getBcp47(newLang));
      wsSetLanguage(newLang);
      try {
        await setUserLanguage(newLang, token);
      } catch {
        // silent
      }
    },
    [wsSetLanguage, token]
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent, interimTranscript]);

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      handleSendMessage(textInput);
      setTextInput("");
    }
  };

  const transliterationHint = labels.transliterationHint;

  return (
    <div className="flex flex-col h-full">
      {/* Controls bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 bg-gray-800 border-b border-gray-700 flex-wrap">
        <LanguageSelector
          value={language}
          onChange={handleLanguageChange}
          label={labels.language}
        />
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            status === "connected" ? "bg-green-900 text-green-300" :
            status === "connecting" ? "bg-yellow-900 text-yellow-300" :
            "bg-red-900 text-red-300"
          }`}>
            {labels[status as keyof typeof labels] as string || status}
          </span>
          <button
            onClick={() => setMicMode(micMode === "ptt" ? "continuous" : "ptt")}
            className="text-xs text-gray-400 hover:text-white border border-gray-600 rounded-lg px-2 py-1 hover:border-gray-400 transition-colors"
          >
            {micMode === "ptt" ? labels.continuousMode : labels.pushToTalk}
          </button>
        </div>
      </div>

      {/* Transliteration hint */}
      {transliterationHint && (
        <div className="px-4 py-2 bg-blue-950 border-b border-blue-900 text-xs text-blue-300">
          💡 {transliterationHint}
        </div>
      )}

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-2"
      >
        {messages.length === 0 && !streamingContent && (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm">
            {labels.tagline}
          </div>
        )}
        <Transcript
          messages={messages}
          streamingContent={streamingContent}
          interimTranscript={interimTranscript}
        />
        {isThinking && !streamingContent && (
          <div className="flex justify-start">
            <div className="bg-gray-700 text-gray-400 rounded-2xl rounded-bl-sm px-4 py-2 text-sm">
              {labels.thinking}
            </div>
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-gray-700 bg-gray-800 p-4">
        <div className="flex items-center gap-4 mb-3 justify-center">
          <MicButton
            mode={micMode}
            isListening={isListening}
            isSupported={isSupported}
            onPTTStart={start}
            onPTTEnd={stop}
            onToggleContinuous={() => isListening ? stop() : start()}
            holdLabel={labels.holdToTalk}
            releaseLabel={labels.releaseToSend}
            startLabel={labels.startListening}
            stopLabel={labels.stopListening}
          />
          <button
            onClick={tts.stop}
            className="text-xs text-gray-400 hover:text-white border border-gray-600 rounded-lg px-3 py-1.5 hover:border-gray-400 transition-colors"
          >
            🔇 {labels.stopSpeaking}
          </button>
        </div>
        <form onSubmit={handleTextSubmit} className="flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={labels.typeMessage}
            className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-2 text-sm border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
          />
          <button
            type="submit"
            disabled={!textInput.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {labels.send}
          </button>
        </form>
      </div>
    </div>
  );
}
