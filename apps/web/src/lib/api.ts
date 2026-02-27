import { User, TokenResponse, LanguagesMap } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }
  return response.json();
}

export async function register(
  email: string,
  password: string,
  displayName?: string
): Promise<TokenResponse> {
  return request<TokenResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, display_name: displayName }),
  });
}

export async function login(
  email: string,
  password: string
): Promise<TokenResponse> {
  return request<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function getMe(token: string): Promise<User> {
  return request<User>("/auth/me", {}, token);
}

export async function getLanguages(): Promise<LanguagesMap> {
  return request<LanguagesMap>("/api/languages");
}

export async function setUserLanguage(
  language: string,
  token: string
): Promise<{ language: string }> {
  return request<{ language: string }>(
    "/api/user/language",
    { method: "PUT", body: JSON.stringify({ language }) },
    token
  );
}

export async function updateProfile(
  displayName: string,
  token: string
): Promise<User> {
  return request<User>(
    "/api/user/profile",
    { method: "PUT", body: JSON.stringify({ display_name: displayName }) },
    token
  );
}
