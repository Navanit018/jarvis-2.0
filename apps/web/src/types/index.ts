export interface User {
  id: number;
  email: string;
  display_name: string | null;
  language: string;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface Language {
  name: string;
  native: string;
  bcp47: string;
  transliteration_hint: string;
}

export interface LanguagesMap {
  [code: string]: Language;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
}

export interface WSConfig {
  type: "config";
  language: string;
  bcp47: string;
  languages: Record<string, string>;
}

export interface WSToken {
  type: "token";
  content: string;
}

export interface WSTool {
  type: "tool";
  name: string;
  result: unknown;
}

export interface WSEnd {
  type: "end";
  content: string;
  history: Array<{ role: string; content: string }>;
}

export interface WSError {
  type: "error";
  content: string;
}

export type WSMessage = WSConfig | WSToken | WSTool | WSEnd | WSError;
