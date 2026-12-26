<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/lb-mark-dark.svg">
  <img src="brand/lb-mark-light.svg" alt="LB" width="96" height="77">
</picture>

# Tchiwa Kibolou Bodjona · Portfolio
Where real-world work meets AI, agentic intelligence, and powerful tools.

Ten working systems, open to any visitor with no account. Four are agents with a back end, live models and a trace of
every step they take, built around a specialty coffee business, Basalt & Bean Coffee Co., the platform's reference
business. Three solve everyday problems, and three let you train a small AI yourself; those six run in the visitor's
browser, on models and algorithms written from scratch.

| Part | Project | Runs on |
|---|---|---|
| LB-01 | Support Desk Agent: cited replies to tickets, approved by a person | Django |
| LB-05 | Data Analyst: plain-language questions to safe SQL | Flask (sync) |
| LB-06 | Incident Commander: AI agents diagnose a simulated outage | Node + TypeScript |
| LB-10 | Eval Lab: every prompt change gets a score | Flask (async) |
| LB-11 | Route Planner: a day of deliveries split into short rounds | the browser |
| LB-12 | Demand Forecaster: four weeks ahead, and how far off it would have been | the browser |
| LB-13 | Privacy Filter: personal data hidden before an AI sees the text | the browser |
| LB-14 | Text Trainer: a classifier you train and correct | the browser |
| LB-15 | Feedback Trainer: a reward model that learns what you prefer | the browser |
| LB-16 | Sketch Trainer: a neural network that learns the symbols you draw | the browser |

Six more were built and are off the site, with their code, services and tests kept here: LB-02 Booking Concierge,
LB-03 Invoice Reader, LB-04 Contract Radar, LB-07 QA Engineer, LB-08 Automation Studio and LB-09 Meeting Recorder.

Front end: Nuxt (Vue 3) with Pinia, in TypeScript, with light and dark themes, in
English and Czech (`/cs`). AI: free tiers from Groq, Cloudflare Workers AI and
OpenRouter behind one gateway, with NVIDIA NIM for private experiments.

- [Design of the site](docs/DESIGN.md)
- [Stack decision](docs/STACK.md)
- [Build playbook](docs/PLAYBOOK.md)
- [Security design](docs/SECURITY.md): no accounts, no login, zero inbound ports
- [The LB mark](brand/README.md)

Status: all ten are built, tested and on the site in English and Czech. The model calls of the four with a back end go
through the AI gateway (LB-00, [how it works](services/gateway/README.md)). The site runs on Vercel at
[landrybodjona.com](https://landrybodjona.com) and the back ends on the owner's Oracle box
behind a Cloudflare tunnel, deployed and verified by the runbook
([`docs/DEPLOY.md`](docs/DEPLOY.md), parts 9 and 11, on 2026-10-10). `just dev-mock` opens every
demo against the mock back end with no keys at all. Still to come: the live evals and LB-10's
nightly, judge and baselines, which the free tiers' daily budgets spread over several days.
[`AGENTS.md`](AGENTS.md) says where each
system lives, and every README says what was measured and what was not.

Run it with Node 22.22.3 or later, pnpm 10 and uv: `just install`, then `just dev`. The
commands are listed in [`AGENTS.md`](AGENTS.md#commands).
