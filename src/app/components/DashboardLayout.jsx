
"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/lib/navigation";

export default function DashboardLayout({ title, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-[var(--background)]">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <main className="flex-1 min-w-0">
        <Header title={title} />

        <nav aria-label="Main navigation" className="flex gap-2 overflow-x-auto border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2 md:hidden">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;
            return <Link key={item.path} href={item.path} aria-current={active ? "page" : undefined} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs ${active ? "bg-violet-600 text-white" : "muted"}`}><Icon size={15} />{item.name}</Link>;
          })}
        </nav>

        <div className="p-5 md:p-8 max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
