"use client";

interface MicButtonProps {
  mode: "ptt" | "continuous";
  isListening: boolean;
  isSupported: boolean;
  onPTTStart?: () => void;
  onPTTEnd?: () => void;
  onToggleContinuous?: () => void;
  holdLabel: string;
  releaseLabel: string;
  startLabel: string;
  stopLabel: string;
}

export function MicButton({
  mode,
  isListening,
  isSupported,
  onPTTStart,
  onPTTEnd,
  onToggleContinuous,
  holdLabel,
  releaseLabel,
  startLabel,
  stopLabel,
}: MicButtonProps) {
  if (!isSupported) {
    return (
      <div className="text-gray-500 text-sm text-center">
        Speech recognition not supported in this browser.
      </div>
    );
  }

  if (mode === "ptt") {
    return (
      <button
        onMouseDown={onPTTStart}
        onMouseUp={onPTTEnd}
        onMouseLeave={onPTTEnd}
        onTouchStart={(e) => { e.preventDefault(); onPTTStart?.(); }}
        onTouchEnd={(e) => { e.preventDefault(); onPTTEnd?.(); }}
        className={`relative w-20 h-20 rounded-full flex items-center justify-center text-white font-semibold text-xs select-none transition-all ${
          isListening
            ? "bg-red-500 scale-105 shadow-lg shadow-red-500/50"
            : "bg-blue-600 hover:bg-blue-500 active:scale-95"
        }`}
      >
        {isListening ? (
          <>
            <span className="absolute w-full h-full rounded-full bg-red-500 animate-ping opacity-50" />
            <span>{releaseLabel}</span>
          </>
        ) : (
          <span>{holdLabel}</span>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={onToggleContinuous}
      className={`relative w-20 h-20 rounded-full flex items-center justify-center text-white font-semibold text-xs select-none transition-all ${
        isListening
          ? "bg-red-500 scale-105 shadow-lg shadow-red-500/50"
          : "bg-green-600 hover:bg-green-500 active:scale-95"
      }`}
    >
      {isListening && (
        <span className="absolute w-full h-full rounded-full bg-red-500 animate-ping opacity-50" />
      )}
      <span>{isListening ? stopLabel : startLabel}</span>
    </button>
  );
}
