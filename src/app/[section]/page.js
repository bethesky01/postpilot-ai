"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CircleAlert, LoaderCircle, Workflow } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import PostGenerator from "@/components/PostGenerator";
import WorkspaceSection from "@/components/WorkspaceSection";
import { navigation } from "@/lib/navigation";

function Integrations() {
  const [status, setStatus] = useState({ loading: true });
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");

  async function refresh() {
    setChecking(true);
    try {
      const response = await fetch("/api/n8n", { cache: "no-store" });
      const data = await response.json();
      setStatus({ ...data, loading: false });
    } catch {
      setStatus({ configured: false, connected: false, loading: false, error: "Could not check server configuration." });
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/n8n", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => { if (active) setStatus({ ...data, loading: false }); })
      .catch(() => { if (active) setStatus({ configured: false, connected: false, loading: false, error: "Could not check server configuration." }); });
    return () => { active = false; };
  }, []);

  async function testWebhook() {
    setMessage("");
    setChecking(true);
    try {
      const response = await fetch("/api/n8n", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "get_stats" }),
      });
      const data = await response.json();
      setMessage(response.ok && data.success ? "Webhook responded successfully." : data.error || "Webhook check failed.");
    } catch {
      setMessage("Could not reach the PostPilot API.");
    } finally {
      setChecking(false);
    }
  }

  return <div className="panel max-w-3xl p-6">
    <div className="flex items-start gap-4">
      <div className="rounded-xl bg-violet-500/10 p-3 text-violet-500"><Workflow size={24} /></div>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold">n8n Cloud</h2>
        <p className="muted mt-1 text-sm">PostPilot sends requests through a server-side webhook. Your secret stays on the server.</p>
      </div>
    </div>
    <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
      {status.loading ? <><LoaderCircle className="animate-spin" size={17} /> Checking configuration…</> : status.configured ? <><CheckCircle2 className="text-green-500" size={17} /> Webhook URL and secret are configured{status.host ? ` (${status.host})` : ""}</> : <><CircleAlert className="text-amber-500" size={17} /> n8n webhook settings are missing</>}
    </div>
    {!status.configured && !status.loading && <p className="muted mt-3 text-sm">For a local app, set <code>N8N_MASTER_URL</code> and <code>N8N_API_KEY</code> in <code>.env.local</code>, then restart the dev server. For a deployed app, add both variables in your hosting project&apos;s environment settings and redeploy.</p>}
    {status.error && <p role="alert" className="mt-3 text-sm text-red-500">{status.error}</p>}
    <div className="mt-5 flex flex-wrap gap-3">
      <button onClick={refresh} disabled={checking} className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm disabled:opacity-60">Refresh status</button>
      <button onClick={testWebhook} disabled={checking || !status.configured} className="rounded-xl bg-violet-600 px-4 py-2 text-sm text-white disabled:opacity-60">Test workflow</button>
    </div>
    {message && <p role="status" className="mt-4 text-sm">{message}</p>}
  </div>;
}

export default function SectionPage({ params }) {
  const { section } = use(params);
  const item = navigation.find(({ path }) => path === `/${section}`);
  if (!item) return <DashboardLayout title="Not found"><div className="panel p-6"><h2 className="text-xl font-semibold">Page not found</h2><Link className="mt-4 inline-block text-violet-500" href="/">Return to overview</Link></div></DashboardLayout>;

  if (section === "generator") return <DashboardLayout title={item.name}><p className="muted mb-6 text-sm">Create a platform ready draft through your n8n workflow.</p><PostGenerator /></DashboardLayout>;
  if (section === "integrations") return <DashboardLayout title={item.name}><Integrations /></DashboardLayout>;
  return <DashboardLayout title={item.name}><WorkspaceSection section={section} title={item.name} /></DashboardLayout>;
}
