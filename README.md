# Pohjoinen AI Creative Testing Assistant

A proof-of-concept web app that helps the Pohjoinen Oy paid social team generate ad creative testing ideas faster using AI.

## What it does

The app takes campaign context as input — product category, season, campaign goal, best/worst performing ads, and previous learnings — and generates:

1. **What's working** — analysis of what's driving results based on your best ad
2. **What's weak** — honest assessment of what's failing and why
3. **10 ad hooks** — short, punchy, season-specific hook lines
4. **5 ad copy variants** — different angles (social proof, urgency, problem/solution, identity)
5. **3 creative concepts** — specific Meta and TikTok concepts with platform context
6. **Designer briefs** — one per concept: format, tone, visuals, typography, what to avoid
7. **Testing plan** — a week-by-week plan with budgets, metrics, and decision rules

It runs in **demo mode** (realistic sample output) if no API key is configured, so you can evaluate the UI and output structure without needing a key.

## Why this exists

Paid social creative testing at an ecommerce brand typically requires a lot of manual back-and-forth: briefing designers, writing copy variants, planning test structures. This tool compresses that process — turning 2-3 hours of creative planning into a 30-second AI generation, grounded in your actual ad performance context.

For Pohjoinen specifically, it's built to produce *Finnish winter-specific* creative ideas, not generic marketing output. The AI prompt explicitly avoids buzzwords and pushes for seasonally relevant, geography-aware hooks.

## How to run locally

**Requirements:** Node.js 18+

```bash
# 1. Clone and install
git clone <this-repo>
cd pohjoinen-creative-assistant
npm install

# 2. Set up your environment
cp .env.example .env.local
# Edit .env.local and add your Anthropic API key (optional — app works in demo mode without it)

# 3. Start the dev server
npm run dev

# 4. Open in browser
# http://localhost:3000
```

The app runs in demo mode (pre-written sample output) if `ANTHROPIC_API_KEY` is not set. To get real AI-generated output, add your key to `.env.local`.

## How to deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy (follow prompts)
vercel

# Or connect your GitHub repo at vercel.com and it deploys automatically on push
```

In the Vercel dashboard, go to **Settings → Environment Variables** and add `ANTHROPIC_API_KEY` with your Anthropic key. The app will then generate real AI output in production.

## What's next

This is a proof of concept. Here's what would make it production-ready:

### 1. Connect Meta / TikTok data via Google Sheets
Export ad performance data from Meta Ads Manager into a shared Google Sheet. Use the Google Sheets API to pull real CTR, CPA, and ROAS numbers directly into the prompt — so the AI analyses actual results, not just descriptions.

### 2. Automate with n8n
Build an n8n workflow that pulls the latest Sheet data weekly, calls the generate API, and posts the output to a Slack channel or Notion page. Zero manual steps — creative testing ideas arrive automatically before Monday planning.

### 3. Canva template workflow
Connect the generated designer briefs to Canva templates via the Canva API or Brand Kit. Brief → template in one click. Designers spend time on craft, not on interpreting format specs.

### 4. Save winning and losing learnings
Add a feedback loop: after each creative test, log results (winning hook, losing concept, what surprised you) back into the system. Pipe these as structured learnings into the next generation cycle. Every run gets smarter.

## Tech stack

- **Next.js 16** (App Router)
- **Anthropic TypeScript SDK** with `claude-opus-4-8`
- **TypeScript** throughout
- Plain CSS (no external UI library — keeps it lightweight and easy to restyle)
- Deployable to **Vercel** with zero configuration
