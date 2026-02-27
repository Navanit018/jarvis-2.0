"use client";

import { User } from "@/types";
import { UILabels } from "@/lib/i18n";

interface NavbarProps {
  user: User | null;
  labels: UILabels;
  onLogout: () => void;
}

export function Navbar({ user, labels, onLogout }: NavbarProps) {
  return (
    <nav className="w-full bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold text-blue-400">{labels.appName}</span>
        <span className="text-xs text-gray-400 hidden sm:inline">{labels.tagline}</span>
      </div>
      {user && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-300 hidden sm:inline">
            {user.display_name || user.email}
          </span>
          <button
            onClick={onLogout}
            className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1 rounded-lg hover:bg-gray-700"
          >
            {labels.logout}
          </button>
        </div>
      )}
    </nav>
  );
}
