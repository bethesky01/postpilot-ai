"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";

export default function PostGenerator() {
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState("linkedin");
  const [tone, setTone] = useState("helpful");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      try {
        const saved = JSON.parse(localStorage.getItem("postpilot-defaults") || "null");
        if (active && saved?.platform) setPlatform(saved.platform);
        if (active && saved?.tone) setTone(saved.tone);
      } catch { /* Use the built-in defaults when browser storage is unavailable. */ }
    });
    return () => { active = false; };
  }, []);

  async function generate(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/n8n", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate", topic: topic.trim(), platform, tone }),
      });
      const data = await response.json();
      if (!response.ok || data.success !== true) throw new Error(data.error || "Post generation failed.");
      setResult(data.post || data);
    } catch (err) {
      setError(err.message || "Post generation failed.");
    } finally {
      setLoading(false);
    }
  }

  const content = typeof result === "string" ? result : result?.content || result?.text || "";
  const hashtags = Array.isArray(result?.hashtags) ? result.hashtags : [];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form onSubmit={generate} className="panel space-y-5 p-6">
        <div>
          <label htmlFor="topic" className="mb-2 block text-sm font-medium">What should the post be about?</label>
          <textarea id="topic" required maxLength={1200} rows={5} value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Share a topic, lesson, or idea…" className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 outline-none focus:border-violet-500" />
          <p className="muted mt-1 text-right text-xs">{topic.length}/1200</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Platform
            <select value={platform} onChange={(event) => setPlatform(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
              <option value="linkedin">LinkedIn</option><option value="x">X</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option>
            </select>
          </label>
          <label className="text-sm font-medium">Tone
            <select value={tone} onChange={(event) => setTone(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
              <option value="helpful">Helpful</option><option value="professional">Professional</option><option value="conversational">Conversational</option><option value="bold">Bold</option>
            </select>
          </label>
        </div>
        <button disabled={loading || !topic.trim()} className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-medium text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? <LoaderCircle size={18} className="animate-spin" /> : <Sparkles size={18} />}
          {loading ? "Generating…" : "Generate post"}
        </button>
        {error && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
      </form>

      <section aria-live="polite" className="panel min-h-64 p-6">
        <h2 className="mb-4 text-lg font-semibold">Draft preview</h2>
        {content ? <><div className="whitespace-pre-wrap text-sm leading-7">{content}</div>{hashtags.length > 0 && <p className="mt-4 text-sm text-violet-500">{hashtags.map((tag) => `#${String(tag).replace(/^#/, "")}`).join(" ")}</p>}</> : <p className="muted text-sm">Your generated post will appear here. Configure the n8n webhook to enable generation.</p>}
      </section>
    </div>
  );
}
