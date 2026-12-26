
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/lib/navigation";
import { Send, ChevronLeft } from "lucide-react";

export default function Sidebar({ collapsed, setCollapsed }) {
  const pathname = usePathname();

  return (
    <aside
      className={`hidden md:flex flex-col h-screen sticky top-0
      border-r border-[var(--border)] bg-[var(--surface)]
      transition-all duration-300
      ${collapsed ? "w-[82px]" : "w-[260px]"}`}
    >
      <div className="h-[82px] flex items-center px-5 gap-3 border-b border-[var(--border)]">
        <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center shrink-0">
          <Send size={20} color="white" />
        </div>

        {!collapsed && (
          <div>
            <h1 className="font-bold text-xl tracking-tight">
              PostPilot <span className="text-violet-500">AI</span>
            </h1>
            <p className="text-xs muted">Content automation</p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1 mt-4">
        {!collapsed && (
          <p className="text-[10px] uppercase tracking-widest muted px-3 mb-3">
            Workspace
          </p>
        )}

        {navigation.map(item => {
          const Icon = item.icon;
          const active = pathname === item.path;

          return (
            <Link
              key={item.path}
              href={item.path}
              aria-current={active ? "page" : undefined}
              title={collapsed ? item.name : ""}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-colors
              ${
                active
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                  : "muted hover:bg-[var(--background)] hover:text-[var(--foreground)]"
              }`}
            >
              <Icon size={19} className="shrink-0" />
              {!collapsed && (
                <span className="font-medium">{item.name}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[var(--border)]">
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="w-full p-3 rounded-xl flex items-center justify-center gap-2 muted hover:bg-[var(--background)]"
        >
          <ChevronLeft
            size={18}
            className={collapsed ? "rotate-180" : ""}
          />
          {!collapsed && <span className="text-sm">Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
