"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken, removeToken } from "@/lib/auth";
import { getMe } from "@/lib/api";
import { User } from "@/types";
import { Navbar } from "@/components/Navbar";
import { VoiceAssistant } from "@/components/VoiceAssistant";
import { getLabels } from "@/lib/i18n";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = getToken();
    if (!t) {
      router.replace("/login");
      return;
    }
    setToken(t);
    getMe(t)
      .then((u) => {
        setUser(u);
        setLoading(false);
      })
      .catch(() => {
        removeToken();
        router.replace("/login");
      });
  }, [router]);

  const handleLogout = () => {
    removeToken();
    router.replace("/login");
  };

  if (loading || !user || !token) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-blue-400 text-xl animate-pulse">JARVIS 2.0</div>
      </div>
    );
  }

  const labels = getLabels(user.language);

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      <Navbar user={user} labels={labels} onLogout={handleLogout} />
      <main className="flex-1 overflow-hidden">
        <VoiceAssistant token={token} initialLanguage={user.language} />
      </main>
    </div>
  );
}
