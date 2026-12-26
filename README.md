# PostPilot AI

PostPilot AI is a social content dashboard for drafting, reviewing, scheduling, and tracking social posts. The app's home route (`/`) opens the Overview dashboard directly. It uses a Next.js interface and an n8n Cloud webhook for AI and publishing actions.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbethesky01%2Fpostpilot-ai&project-name=postpilot-ai)

Click **Deploy with Vercel**, connect your GitHub account, and deploy the repository. Vercel gives you a live dashboard URL; opening that URL goes straight to the PostPilot Overview. Connect the repository to Vercel once and future pushes to the production branch deploy automatically. The dashboard itself can open before n8n is configured; generation and live workflow data need the n8n settings below.

## Dashboard features

- Overview with post counts, recent posts, challenge progress, and quick links.
- AI post generation for LinkedIn, X, Instagram, and Facebook, with selectable tone.
- Draft studio, approvals, publishing calendar, post history, and analytics.
- Failed-post notifications and n8n integration status.
- A 30-day challenge tracker and generator defaults saved in the current browser.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```powershell
npm install
# Only copy this when .env.local does not already exist.
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev
```

Open <http://localhost:3000>. Restart the dev server after changing `.env.local`.

## Connect n8n Cloud

1. In n8n, create a workflow with a **Webhook** trigger using `POST` and a **Respond to Webhook** node at the end. Activate the workflow and copy its **Production URL**.
2. Configure the workflow to accept the `x-postpilot-key` header. Compare it with a secret stored in n8n credentials or an environment variable; reject the request if it does not match. Do not put the secret in workflow response data.
3. Add the production webhook URL to `N8N_MASTER_URL` and the same shared secret to `N8N_API_KEY`. For local development, put them in `postpilot-ai/.env.local`. For the hosted dashboard, add them under your Vercel project's **Settings → Environment Variables** and redeploy.
4. In the workflow, read the incoming JSON action and route it to your content generation, approval, publishing, stats, history, or calendar logic. Add the AI and social platform credentials inside n8n.
5. Return JSON from **Respond to Webhook**. Every successful response must include `"success": true`.
6. Visit **Integrations → Test workflow** in PostPilot. The test sends `{ "action": "get_stats" }`.

`N8N_API_KEY` stores the shared secret that your workflow checks in the request header. The app calls the webhook from its server route, so the secret stays on the server.

The dashboard, generator, content studio, approvals, calendar, history, analytics, and failure notifications use the corresponding n8n actions. The challenge tracker and generator defaults are saved in the current browser. `get_history` must return a `posts` array and `get_calendar` must return an `events` array for those views to show data.

### Request contract

PostPilot sends a JSON object with an `action`. The generator sends:

```json
{
  "action": "generate",
  "topic": "A practical lesson from learning data structures",
  "platform": "linkedin",
  "tone": "helpful"
}
```

Supported actions: `generate`, `regenerate`, `approve`, `reject`, `publish`, `schedule`, `get_stats`, `get_history`, and `get_calendar`. Action-specific fields such as `post_id` and `scheduled_at` are sent as JSON fields. Implement the actions your workflow supports.

Return a successful generation response like:

```json
{
  "success": true,
  "post": {
    "post_id": "post-123",
    "content": "Your generated post text",
    "hashtags": ["learning", "coding"]
  }
}
```

For dashboard stats, return `{"success":true,"stats":{"generated":0,"published":0,"drafts":0,"failed":0},"posts":[]}`. For history return `{"success":true,"posts":[]}`; for calendar return `{"success":true,"events":[]}`. The workflow can return additional fields. Errors should return a useful `error` string and a non-2xx HTTP status where possible.

## Commands

```powershell
npm run dev
npm run lint
npm run build
npm run start
```

`npm run start` serves the last successful production build.
