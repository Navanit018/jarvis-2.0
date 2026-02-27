"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WSMessage, WSConfig } from "@/types";

interface UseWebSocketOptions {
  token: string | null;
  onMessage: (msg: WSMessage) => void;
  onConfig?: (config: WSConfig) => void;
}

interface UseWebSocketResult {
  sendMessage: (message: string, language: string) => void;
  setLanguage: (language: string) => void;
  status: "connecting" | "connected" | "disconnected";
  disconnect: () => void;
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";
const RECONNECT_DELAY = 3000;

export function useWebSocket({
  token,
  onMessage,
  onConfig,
}: UseWebSocketOptions): UseWebSocketResult {
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected">("disconnected");
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldReconnect = useRef(true);
  const onMessageRef = useRef(onMessage);
  const onConfigRef = useRef(onConfig);

  useEffect(() => {
    onMessageRef.current = onMessage;
    onConfigRef.current = onConfig;
  });

  const connect = useCallback(() => {
    if (!token) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setStatus("connecting");
    const ws = new WebSocket(`${WS_URL}/ws/chat?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => setStatus("connected");

    ws.onmessage = (event) => {
      try {
        const msg: WSMessage = JSON.parse(event.data);
        if (msg.type === "config") {
          onConfigRef.current?.(msg as WSConfig);
        }
        onMessageRef.current(msg);
      } catch {
        console.error("Failed to parse WS message:", event.data);
      }
    };

    ws.onclose = () => {
      setStatus("disconnected");
      wsRef.current = null;
      if (shouldReconnect.current && token) {
        reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [token]);

  const disconnect = useCallback(() => {
    shouldReconnect.current = false;
    if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    wsRef.current?.close();
    setStatus("disconnected");
  }, []);

  useEffect(() => {
    shouldReconnect.current = true;
    if (token) connect();
    return () => {
      shouldReconnect.current = false;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [token, connect]);

  const sendMessage = useCallback((message: string, language: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "chat", message, language }));
    }
  }, []);

  const setLanguage = useCallback((language: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "set_language", language }));
    }
  }, []);

  return { sendMessage, setLanguage, status, disconnect };
}
