"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LoaderCircle, RefreshCw } from "lucide-react";

const defaults = { platform: "linkedin", tone: "helpful" };

async function callN8n(payload) {
  const response = await fetch("/api/n8n", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success !== true) {
    throw new Error(data.error || `Request failed (${response.status}).`);
  }
  return data;
}

function safeDate(value) {
  if (!value) return "No date";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function PostList({ posts, approval = false, studio = false, onAction, busyId }) {
  const [scheduledAt, setScheduledAt] = useState("");
  if (!posts.length) return <p className="muted text-sm">Nothing here yet. Generate a post to get started.</p>;
  return <div className="space-y-3">{posts.map((post, index) => {
    const id = post.post_id || post.id || `post-${index}`;
    return <article key={id} className="rounded-xl border border-[var(--border)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">{post.topic || post.title || post.platform || "Post"}</p>
        <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-xs text-violet-500">{post.status || "draft"}</span>
      </div>
      <p className="muted mt-2 whitespace-pre-wrap text-sm">{post.content || post.text || "No post text returned by workflow."}</p>
      <p className="muted mt-3 text-xs">{[post.platform, post.scheduled_at ? safeDate(post.scheduled_at) : null].filter(Boolean).join(" · ")}</p>
      {approval && post.post_id && <div className="mt-3 flex gap-2">
        <button disabled={busyId === id} onClick={() => onAction("approve", post.post_id)} className="rounded-lg bg-violet-600 px-3 py-2 text-xs text-white disabled:opacity-50">Approve</button>
        <button disabled={busyId === id} onClick={() => onAction("reject", post.post_id)} className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs disabled:opacity-50">Reject</button>
      </div>}
      {studio && post.post_id && <div className="mt-3 flex flex-wrap items-center gap-2">
        <button disabled={busyId === id} onClick={() => onAction("regenerate", post.post_id)} className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs disabled:opacity-50">Regenerate</button>
        <button disabled={busyId === id} onClick={() => onAction("publish", post.post_id)} className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs disabled:opacity-50">Publish now</button>
        <input aria-label="Schedule date and time" type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-2 text-xs" />
        <button disabled={busyId === id || !scheduledAt} onClick={() => onAction("schedule", post.post_id, { scheduled_at: new Date(scheduledAt).toISOString() })} className="rounded-lg bg-violet-600 px-3 py-2 text-xs text-white disabled:opacity-50">Schedule</button>
      </div>}
    </article>;
  })}</div>;
}

export default function WorkspaceSection({ section, title }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!["tracker", "settings"].includes(section));
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [completedDays, setCompletedDays] = useState([]);
  const [settings, setSettings] = useState(defaults);
  const [saved, setSaved] = useState(false);

  async function load() {
    const action = section === "calendar" ? "get_calendar" : section === "analytics" ? "get_stats" : "get_history";
    setLoading(true);
    setError("");
    try { setData(await callN8n({ action })); }
    catch (err) { setError(err.message || "Could not load workflow data."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    if (section === "settings") {
      let active = true;
      Promise.resolve().then(() => {
        try {
          const value = JSON.parse(localStorage.getItem("postpilot-defaults") || "null");
          if (active && value && typeof value === "object") setSettings({ ...defaults, ...value });
        } catch { /* Keep safe defaults when saved browser data is invalid. */ }
      });
      return () => { active = false; };
    }
    if (section === "tracker") {
      let active = true;
      Promise.resolve().then(() => {
        try {
          const value = JSON.parse(localStorage.getItem("postpilot-challenge") || "[]");
          if (active && Array.isArray(value)) setCompletedDays(value.filter((day) => Number.isInteger(day) && day >= 1 && day <= 30));
        } catch { /* Keep an empty tracker when saved browser data is invalid. */ }
      });
      return () => { active = false; };
    }
    let active = true;
    Promise.resolve().then(() => { if (active) load(); });
    return () => { active = false; };
  // `section` is the only input to the initial load.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  const posts = useMemo(() => Array.isArray(data?.posts) ? data.posts : [], [data]);
  const approvalPosts = useMemo(() => posts.filter((post) => ["draft", "pending", "review", "awaiting_approval"].includes(String(post.status || "draft").toLowerCase())), [posts]);

  async function updatePost(action, postId, extra = {}) {
    setBusyId(postId);
    setError("");
    try { await callN8n({ action, post_id: postId, ...extra }); await load(); }
    catch (err) { setError(err.message || `Could not ${action} this post.`); }
    finally { setBusyId(""); }
  }

  function toggleDay(day) {
    const next = completedDays.includes(day) ? completedDays.filter((item) => item !== day) : [...completedDays, day].sort((a, b) => a - b);
    setCompletedDays(next);
    try { localStorage.setItem("postpilot-challenge", JSON.stringify(next)); } catch { setError("Browser storage is unavailable; this change may not persist after refresh."); }
  }

  if (section === "tracker") {
    const percent = Math.round(completedDays.length / 30 * 100);
    return <section className="panel max-w-3xl p-6"><p className="muted mb-4 text-sm">Your 30 day challenge progress is saved in this browser.</p><div className="h-3 overflow-hidden rounded-full bg-[var(--border)]"><div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${percent}%` }} /></div><p className="muted mt-2 text-xs">{completedDays.length} / 30 completed · {percent}%</p><div className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-10">{Array.from({ length: 30 }, (_, index) => { const day = index + 1; const active = completedDays.includes(day); return <button key={day} aria-pressed={active} aria-label={`Day ${day}${active ? ", complete" : ", incomplete"}`} onClick={() => toggleDay(day)} className={`aspect-square rounded-lg border text-sm ${active ? "border-violet-500 bg-violet-600 text-white" : "border-[var(--border)] muted hover:border-violet-500"}`}>{day}</button>; })}</div></section>;
  }

  if (section === "settings") return <form className="panel max-w-xl space-y-5 p-6" onSubmit={(event) => { event.preventDefault(); try { localStorage.setItem("postpilot-defaults", JSON.stringify(settings)); setSaved(true); } catch { setSaved(false); setError("Browser storage is unavailable; settings could not be saved."); } }}>
    <p className="muted text-sm">These defaults are saved in this browser and preselected in the post generator.</p>
    <label className="block text-sm font-medium">Default platform<select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3" value={settings.platform} onChange={(event) => setSettings({ ...settings, platform: event.target.value })}><option value="linkedin">LinkedIn</option><option value="x">X</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option></select></label>
    <label className="block text-sm font-medium">Default tone<select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3" value={settings.tone} onChange={(event) => setSettings({ ...settings, tone: event.target.value })}><option value="helpful">Helpful</option><option value="professional">Professional</option><option value="conversational">Conversational</option><option value="bold">Bold</option></select></label>
    <button className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white">Save settings</button>{saved && <p role="status" className="text-sm text-green-500">Settings saved.</p>}{error && <p role="alert" className="text-sm text-red-500">{error}</p>}
  </form>;

  const events = Array.isArray(data?.events) ? data.events : [];
  const stats = data?.stats && typeof data.stats === "object" ? data.stats : {};
  const visiblePosts = section === "approvals"
    ? approvalPosts
    : section === "studio"
      ? posts.filter((post) => ["draft", "pending", "review", "awaiting_approval"].includes(String(post.status || "draft").toLowerCase()))
      : section === "notifications"
        ? posts.filter((post) => ["failed", "error"].includes(String(post.status || "").toLowerCase()))
        : posts;

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="muted text-sm">Live data from your n8n workflow.</p>
      <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-sm disabled:opacity-60"><RefreshCw size={15} className={loading ? "animate-spin" : ""} />Refresh</button>
    </div>
    {error && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
    {loading ? <div className="panel flex items-center gap-2 p-6 text-sm"><LoaderCircle className="animate-spin" size={18} />Loading {title.toLowerCase()}…</div>
      : section === "analytics" ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Generated", "generated"], ["Published", "published"], ["Drafts", "drafts"], ["Failed", "failed"]].map(([label, key]) => <div key={key} className="panel p-5"><p className="muted text-sm">{label}</p><p className="mt-3 text-3xl font-bold">{Number.isFinite(Number(stats[key])) ? Number(stats[key]) : "—"}</p></div>)}</div>
      : section === "calendar" ? <div className="panel p-6">{events.length ? <div className="space-y-3">{events.map((event, index) => <article key={event.id || event.post_id || index} className="rounded-xl border border-[var(--border)] p-4"><p className="font-medium">{event.title || event.topic || event.platform || "Scheduled post"}</p><p className="muted mt-1 text-sm">{safeDate(event.scheduled_at || event.start || event.date)}</p>{(event.content || event.text) && <p className="muted mt-2 whitespace-pre-wrap text-sm">{event.content || event.text}</p>}</article>)}</div> : <p className="muted text-sm">No calendar events returned. Ensure your workflow returns an `events` array.</p>}</div>
      : <div className="panel p-6">{section === "notifications" && !visiblePosts.length && !error ? <p className="muted text-sm">No failed posts reported by the workflow.</p> : <PostList posts={visiblePosts} approval={section === "approvals"} studio={section === "studio"} onAction={updatePost} busyId={busyId} />}</div>}
    {section === "approvals" && <Link href="/generator" className="inline-flex rounded-xl bg-violet-600 px-4 py-2 text-sm text-white">Create a new draft</Link>}
  </div>;
}
