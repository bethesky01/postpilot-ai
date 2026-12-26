import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const allowedActions = new Set([
  "generate",
  "regenerate",
  "approve",
  "reject",
  "publish",
  "schedule",
  "get_stats",
  "get_history",
  "get_calendar",
]);

const requiredFields = {
  generate: ["topic", "platform"],
  regenerate: ["post_id"],
  approve: ["post_id"],
  reject: ["post_id"],
  publish: ["post_id"],
  schedule: ["post_id", "scheduled_at"],
};

function getN8nConfig() {
  const url = process.env.N8N_MASTER_URL?.trim();
  const key = process.env.N8N_API_KEY?.trim();
  if (!url || !key) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost") {
      return { error: "N8N_MASTER_URL must use HTTPS." };
    }
    return { url: parsed.toString(), key, host: parsed.host };
  } catch {
    return { error: "N8N_MASTER_URL must be a valid webhook URL." };
  }
}

export async function GET() {
  const config = getN8nConfig();
  if (!config) {
    return NextResponse.json({ configured: false, connected: false });
  }
  if (config.error) {
    return NextResponse.json(
      { configured: true, connected: false, error: config.error },
      { status: 500 },
    );
  }
  return NextResponse.json({ configured: true, connected: null, host: config.host });
}

export async function POST(request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 64_000) {
    return NextResponse.json(
      { success: false, error: "Request body is too large." },
      { status: 413 },
    );
  }

  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { success: false, error: "Content-Type must be application/json." },
      { status: 415 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, error: "Request body must be a JSON object." },
      { status: 400 },
    );
  }

  if (!allowedActions.has(body.action)) {
    return NextResponse.json(
      { success: false, error: "Invalid action." },
      { status: 400 },
    );
  }

  const missing = (requiredFields[body.action] || []).filter(
    (field) => typeof body[field] !== "string" || !body[field].trim(),
  );
  if (missing.length) {
    return NextResponse.json(
      { success: false, error: `Required field${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}.` },
      { status: 400 },
    );
  }
  if (body.action === "schedule" && (!Number.isFinite(Date.parse(body.scheduled_at)) || Date.parse(body.scheduled_at) <= Date.now())) {
    return NextResponse.json(
      { success: false, error: "scheduled_at must be a valid future date and time." },
      { status: 400 },
    );
  }

  const config = getN8nConfig();
  if (!config) {
    return NextResponse.json(
      { success: false, error: "n8n is not configured. Add N8N_MASTER_URL and N8N_API_KEY to .env.local, then restart the app." },
      { status: 503 },
    );
  }
  if (config.error) {
    return NextResponse.json({ success: false, error: config.error }, { status: 500 });
  }

  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-postpilot-key": config.key,
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });

    const raw = await response.text();
    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { success: false, error: "n8n returned a non-JSON response. Check that the workflow ends with a Respond to Webhook node." },
        { status: 502 },
      );
    }

    if (!response.ok) {
      const message = response.status === 404
        ? "n8n returned 404. Check that N8N_MASTER_URL is the active workflow's Production URL, not its Test URL."
        : result?.error || `n8n returned HTTP ${response.status}.`;
      return NextResponse.json(
        { success: false, error: message },
        { status: response.status >= 400 && response.status < 500 ? response.status : 502 },
      );
    }
    if (!result || typeof result !== "object" || result.success !== true) {
      return NextResponse.json(
        { success: false, error: result?.error || "The n8n workflow did not return success: true." },
        { status: 502 },
      );
    }
    return NextResponse.json(result);
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return NextResponse.json(
      { success: false, error: timedOut ? "n8n request timed out after 30 seconds." : "Could not reach the n8n webhook. Check the URL and workflow activation." },
      { status: 502 },
    );
  }
}
