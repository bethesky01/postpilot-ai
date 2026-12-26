# PostPilot AI

PostPilot AI is an AI-assisted social media workspace. It helps creators and teams turn an idea into a platform-ready post, review drafts, plan publishing, and track post activity from one dashboard.

To create a post, enter a topic and choose a platform and tone. PostPilot sends that request to your n8n workflow, which connects to the AI service and social platforms that you configure. The dashboard also includes draft review, approvals, a publishing calendar, post history, analytics, failed-post notices, and a 30-day challenge tracker. The app's home route (`/`) opens the PostPilot Overview dashboard directly.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbethesky01%2Fpostpilot-ai&project-name=postpilot-ai)

## Visit here

- **Live website:** Add the URL Vercel gives you after the first deployment. The live site opens directly to the dashboard.
- **Deploy the website:** Click the Vercel button above to connect this GitHub repository and create the live URL.
- **Source code:** [github.com/bethesky01/postpilot-ai](https://github.com/bethesky01/postpilot-ai)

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
3. Add `N8N_MASTER_URL` with the production webhook URL and `N8N_API_KEY` with the matching shared secret. For local development, set both in `.env.local` beside this README. For the hosted dashboard, add both under your Vercel project settings in Environment Variables, then redeploy.
4. In the workflow, read the incoming JSON action and route it to your content generation, approval, publishing, stats, history, or calendar logic. Add the AI and social platform credentials inside n8n.
5. Return JSON from **Respond to Webhook**. Every successful response must include `"success": true`.
6. In PostPilot, open Integrations and choose Test workflow. The test sends the get_stats action.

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

## Tags

#PostPilotAI #AIContentCreation #SocialMediaManagement #ContentAutomation #NextJS #n8n
