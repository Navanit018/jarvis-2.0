"use client";

import { Message } from "@/types";

interface TranscriptProps {
  messages: Message[];
  streamingContent: string;
  interimTranscript: string;
}

export function Transcript({ messages, streamingContent, interimTranscript }: TranscriptProps) {
  return (
    <div className="flex flex-col gap-3 w-full">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex ${
            msg.role === "user"
              ? "justify-end"
              : msg.role === "system"
              ? "justify-center"
              : "justify-start"
          }`}
        >
          <div
            className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-blue-600 text-white rounded-br-sm"
                : msg.role === "system"
                ? "bg-yellow-800 text-yellow-100 text-xs px-3 py-1 rounded-full"
                : "bg-gray-700 text-gray-100 rounded-bl-sm"
            }`}
          >
            {msg.content}
          </div>
        </div>
      ))}

      {streamingContent && (
        <div className="flex justify-start">
          <div className="max-w-[80%] bg-gray-700 text-gray-100 rounded-2xl rounded-bl-sm px-4 py-2 text-sm leading-relaxed">
            {streamingContent}
            <span className="inline-block w-2 h-4 bg-blue-400 animate-pulse ml-1 align-middle" />
          </div>
        </div>
      )}

      {interimTranscript && (
        <div className="flex justify-end">
          <div className="max-w-[80%] bg-blue-900 text-blue-200 rounded-2xl rounded-br-sm px-4 py-2 text-sm leading-relaxed italic opacity-80">
            {interimTranscript}
          </div>
        </div>
      )}
    </div>
  );
}
