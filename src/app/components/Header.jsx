
"use client";

import Link from "next/link";
import { Plug, Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export default function Header({ title }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-[82px] border-b border-[var(--border)]
      flex items-center justify-between px-5 md:px-8
      bg-[var(--surface)]">

      <div>
        <p className="text-xs muted">Workspace / PostPilot AI</p>
        <h2 className="text-xl font-semibold mt-1">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="p-3 rounded-xl border border-[var(--border)]"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <Link href="/integrations" className="rounded-xl border border-[var(--border)] p-3" aria-label="Open integrations" title="Integrations">
          <Plug size={18} />
        </Link>

        <div className="w-10 h-10 rounded-full bg-violet-600
          flex items-center justify-center font-semibold text-white">
          PP
        </div>
      </div>
    </header>
  );
}
