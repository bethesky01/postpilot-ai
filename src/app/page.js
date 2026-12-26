"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, FileText, Send, Sparkles, Target } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import StatCard from "@/components/StatCard";

const emptyStats = { generated: 0, published: 0, drafts: 0, failed: 0 };

export default function Home() {
  const [stats, setStats] = useState(emptyStats);
  const [recentPosts, setRecentPosts] = useState([]);
  const [completedDays, setCompletedDays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/n8n", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "get_stats" }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) throw new Error(result.error || "Could not load dashboard data.");
      const next = result.stats && typeof result.stats === "object" ? result.stats : {};
      setStats(Object.fromEntries(Object.keys(emptyStats).map((key) => [key, Number.isFinite(Number(next[key])) ? Number(next[key]) : 0])));
      setRecentPosts(Array.isArray(result.posts) ? result.posts.slice(0, 5) : []);
    } catch (err) {
      setError(err.message || "Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      loadDashboard();
      try {
        const saved = JSON.parse(localStorage.getItem("postpilot-challenge") || "[]");
        if (active && Array.isArray(saved)) setCompletedDays(saved.filter((day) => Number.isInteger(day) && day >= 1 && day <= 30));
      } catch { /* Keep the dashboard available if browser storage is unavailable. */ }
    });
    return () => { active = false; };
  }, [loadDashboard]);

  const percent = Math.round(completedDays.length / 30 * 100);

  return <DashboardLayout title="Overview">
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div><h2 className="text-2xl font-bold">Welcome to PostPilot AI</h2><p className="muted mt-2 text-sm">Create, review, and manage your social content.</p></div>
      <Link href="/generator" className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-white hover:bg-violet-500"><Sparkles size={18} />Generate post</Link>
    </div>

    {error && <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-500/10 p-4 text-sm text-red-500"><span>{error}</span><button onClick={loadDashboard} disabled={loading} className="rounded-lg border border-red-500/30 px-3 py-2 disabled:opacity-50">Retry</button></div>}

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Total generated" value={loading ? "…" : stats.generated} description="AI generated posts" icon={FileText} color="violet" />
      <StatCard title="Published posts" value={loading ? "…" : stats.published} description="Successfully published" icon={Send} color="green" />
      <StatCard title="Pending drafts" value={loading ? "…" : stats.drafts} description="Awaiting your review" icon={Target} color="blue" />
      <StatCard title="Failed posts" value={loading ? "…" : stats.failed} description="Need attention" icon={AlertCircle} color="orange" />
    </div>

    <div className="mt-8 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <section className="panel p-6 xl:col-span-2">
        <div className="mb-6 flex items-center justify-between gap-3"><div><h3 className="text-lg font-semibold">30 day challenge</h3><p className="muted mt-1 text-sm">Track your learning and posting journey</p></div><Link href="/tracker" className="text-sm text-violet-500">Open tracker →</Link></div>
        <div className="h-3 overflow-hidden rounded-full bg-[var(--border)]"><div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${percent}%` }} /></div>
        <div className="muted mt-3 flex justify-between text-xs"><span>{completedDays.length} / 30 completed</span><span>{percent}%</span></div>
        <div className="mt-6 grid grid-cols-6 gap-2 sm:grid-cols-10">{Array.from({ length: 30 }, (_, index) => <div key={index} className={`flex aspect-square items-center justify-center rounded-lg border text-sm ${completedDays.includes(index + 1) ? "border-violet-500 bg-violet-600 text-white" : "border-[var(--border)] muted"}`}>{index + 1}</div>)}</div>
      </section>

      <section className="panel p-6"><h3 className="mb-5 text-lg font-semibold">Quick actions</h3><div className="space-y-3">{[["Generate a post", "/generator", Sparkles], ["Review drafts", "/approvals", CheckCircle2], ["View calendar", "/calendar", Target], ["View analytics", "/analytics", Send]].map(([label, href, Icon]) => <Link href={href} key={href} className="flex items-center justify-between rounded-xl border border-transparent bg-[var(--background)] p-3 hover:border-violet-500"><span className="flex items-center gap-3 text-sm"><Icon size={18} className="text-violet-500" />{label}</span><ArrowRight size={16} /></Link>)}</div></section>
    </div>

    <section className="panel mt-8 p-6"><div className="mb-5 flex items-center justify-between gap-3"><h3 className="text-lg font-semibold">Recent posts</h3><Link href="/history" className="text-sm text-violet-500">View all →</Link></div>
      {loading ? <p className="muted text-sm">Loading posts…</p> : recentPosts.length === 0 ? <p className="muted text-sm">No posts available yet. Generate your first post.</p> : <div className="space-y-3">{recentPosts.map((post, index) => <article key={post.post_id || post.id || index} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--background)] p-3"><div><p className="text-sm font-medium">{post.topic || post.title || post.platform || "Post"}</p><p className="muted mt-1 text-xs">{post.platform || "Platform not specified"}</p></div><span className="text-xs text-violet-500">{post.status || "draft"}</span></article>)}</div>}
    </section>
  </DashboardLayout>;
}
