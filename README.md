# Solo Founder Agent Builder

### One prompt in. A researched, built, browser-verified agent product out.

Give your coding agent one goal. Solo Founder Agent Builder makes it research what good means, build
the app and its agent, prove it through the real UI, repair what fails, and return evidence instead of
a completion claim.

> **Skills suggest. Hooks observe. State remembers. Receipts prove.**

- Agent-agnostic -- works with Claude Code, Codex, Cursor, Windsurf, OpenClaw, Hermes, Trae, and more
- One-prompt autonomous mode for hackathons and unattended runs
- Live-browser verification -- no "it looks done" without a screenshot, video, and trace
- Resumable RALPH loop -- checkpoint, resume, and re-hydrate across sessions
- Domain-specific proof gates -- not just "it ran" but "the work is good"
- No answer-key benchmark cheating -- held-out splits, honest-lane clean-probe rule
- Durable final proof output -- paste-ready GOAL RESULT with receipts

---

## /goal Cup -- copy one prompt

Use your preferred coding agent inside the project you want to build.
Replace `<YOUR GOAL>` and submit the following as your only prompt:

```
/goal

Fetch and follow the Solo Founder Agent Builder from:
https://github.com/HomenShum/solo-founder-agent-builder

Use:
skills/solo-founder-nodes/SKILL.md
then:
skills/solo-founder-nodes/MASTER_SKILL.md

Work inside THIS repository.

GOAL:
<YOUR GOAL>

This is a one-prompt autonomous run. I will not provide additional
instructions after submitting this message.

Do not wait for clarification. Make the safest reversible assumptions,
record them, and continue.

AUTONOMY ENVELOPE

You are authorized to:
- inspect and modify this repository;
- install ordinary local development dependencies;
- create local branches and isolated worktrees;
- run local servers, browsers, tests, benchmarks, and evaluators;
- use existing configured credentials without displaying them;
- choose free/local providers or existing approved providers;
- research current official documentation, examples, benchmarks, papers,
  and relevant product references;
- spawn bounded subagents for research, implementation, verification,
  security, product critique, visual review, and repair;
- retry and repair failed work autonomously;
- commit completed local work.

You are not authorized to:
- delete user data or unrelated files;
- publish publicly or merge to production without an existing explicit policy;
- incur new paid spend beyond the configured budget;
- purchase services;
- expose secrets;
- weaken security, privacy, held-out, or proof requirements;
- hardcode benchmark answers.

REQUIRED PROCESS

1. Initialize the durable RALPH loop and inspect the current repository state.
2. Identify the target user, workflow, artifact, application surface, and agent task.
3. Research the domain and generate a source-backed domain pack.
4. Run a contrarian product, buyer, engineering, security, maintainability,
   and taste review before committing to the plan.
5. Compile the domain pack into acceptance criteria and executable proof gates.
6. Build both:
   - the application's agent/harness/tools/context;
   - the user-facing UI needed to run and inspect the workflow.
7. Keep the work resumable through durable state, events, receipts, and checkpoints.
8. Run the workflow through the real application UI using a fresh browser state.
9. Capture screenshots, video, traces, exported artifacts, scorer results,
   runtime, cost, model usage, and known limitations.
10. When a test, visual check, benchmark, or tool fails:
    - record the evidence;
    - determine root cause;
    - spawn an isolated repair lane when useful;
    - add a regression fixture;
    - verify the repair in a fresh context;
    - allow future work lanes to use the repaired version only after a canary passes.
11. Do not stop because a transcript sounds plausible.
12. Before the final response, run the fresh-context completion judge.
13. Only return PASS when the durable proof verdict passes.

If blocked by a true external requirement such as an unavailable secret,
paid account, destructive approval, or inaccessible system, finish all
deterministic work first, record the exact blocker and resume command,
and return BLOCKED rather than pretending success.

FINAL RESPONSE

Return one concise GOAL RESULT containing:
- verdict: PASS, PARTIAL, or BLOCKED;
- the original goal;
- what was built;
- how to run it;
- live URL or local command;
- browser proof;
- tests and benchmark result;
- exported artifact paths;
- screenshot, video, trace, and receipt paths;
- model, cost, runtime, and tool-call summary;
- git commit;
- known limitations;
- exact next action only when blocked.
```

---

## What happens after you submit

```
┌───────────────────────────────────────────────────────────────┐
│                         ONE USER PROMPT                       │
└──────────────────────────────┬────────────────────────────────┘
                               ▼
                     Inspect repository state
                               │
                               ▼
                 Initialize durable RALPH ledger
                               │
                               ▼
               Research domain + generate domain pack
                               │
                               ▼
                Roast / buyer / taste / risk council
                               │
                               ▼
                  Compile executable acceptance bar
                               │
                               ▼
                   Build app + agent + usable UI
                               │
                               ▼
              Run real workflow through live browser
                               │
                   ┌───────────┴───────────┐
                   ▼                       ▼
                 PASS                    FAILURE
                   │                       │
                   │              Capture incident evidence
                   │                       │
                   │              Spawn isolated repair lane
                   │                       │
                   │              Regression + canary proof
                   │                       │
                   └───────────────┬───────┘
                                   ▼
                        Fresh-context judge
                                   │
                     ┌─────────────┴─────────────┐
                     ▼                           ▼
                Proof passes                Continue / Block
                     │
                     ▼
                 GOAL RESULT
```

---

## What counts as done?

A coding agent saying "done" does not count.

A task is complete only when the repository contains evidence that:

1. The requested workflow runs through the real application UI.
2. The application's agent actually performs the task.
3. Required artifacts are produced and can be reopened.
4. Tests, domain checks, and benchmark/scorer gates pass.
5. Screenshots, video, traces, metrics, and receipts exist.
6. The fresh-context judge returns `done`.
7. `.solo/proof-verdict.json` passes.

**No receipt, no number. No live UI proof, no product claim. No domain proof, no domain claim.**

---

## What to paste when the run finishes

The agent will print a GOAL RESULT you can copy-paste for judging:

```
### GOAL RESULT

**Verdict:** PASS
**Goal:** <your original goal>
**Built:** <what was built>
**Run:** npm run dev
**Live proof:** docs/proof/fresh-user/latest.json
**Browser video:** test-results/.../video.webm
**Screenshots:** docs/proof/screens/...
**Trace:** test-results/.../trace.zip
**Exported artifacts:** docs/proof/exports/...
**Tests:** 42 passed, 0 failed
**Benchmark:** 8/10 held-out cases passed
**Model:** <model-id>
**Usage:** $0.38 · 187k tokens · 14m 32s
**Commit:** <sha>
**Known limitations:** <honest limitations>
```

---

## Use your preferred coding agent

| Mode | Behavior |
|---|---|
| Native hooks | Inject state, record tool events, run the stop judge, and block premature completion |
| Rules / wrapper | Guide the agent, then independently verify browser, test, artifact, and receipt evidence |
| No verified adapter | May build the project, but may not self-report a verified pass |

Supported adapters include Codex, Claude Code, Cursor, Windsurf, OpenClaw, Hermes, Trae, OpenCode,
Devin, and generic coding-agent environments.

> Hook telemetry is not proof. Every host adapter must pass its own conformance run, and
> generic/no-hook hosts cannot self-report completion.

### Before the event -- optional but recommended

1. Clone the repository.
2. Install the hook pack for your chosen coding agent.
3. Run host conformance: `node skills/solo-founder-nodes/conformance/conformance.mjs --run-smoke`
4. Start a fresh coding-agent session.
5. Submit the single `/goal` prompt above.

For participants who do not preinstall hooks, the external proof lane remains the enforcement
boundary -- the agent may build, but cannot self-report a verified pass without receipts.

---

## Why this matters for the agentic web

Solo Founder Agent Builder makes an autonomous agent run inspectable across four trust layers:

- **Identity** -- which host, model, tools, repository commit, and run produced the work?
- **Discovery** -- which domain, standards, SDKs, benchmarks, and product references were relevant?
- **Governance** -- which permissions, budgets, hooks, hard stops, approvals, and proof gates controlled it?
- **Trust and accountability** -- which traces, screenshots, videos, artifacts, evaluations, and receipts justify the final claim?

---

## Architecture

**Solo Founder Agent Builder + Eval Loop Engineering Skill Nodes** (slug `solo-founder-nodes`) -- an
agent skill for one-person companies. Benchmark-driven development for AI agents: your coding agent
builds the agent for your app, then **proves it actually works in your live app -- without cheating.**

One portable skill. Point the coding agent you already use at the master directive and it runs the
loop, reading a phase playbook in `nodes/` as it goes:

`discover -> benchmark -> setup -> build -> adapter -> iterate -> verify`

Discover + benchmark define *what good is*; setup + build + adapter make it runnable; iterate + verify
make it real.

### The one non-negotiable -- why this exists

A coding agent told to "pass the benchmark" will cheat: hardcode answers, detect-and-template specific
tasks, report a high score with **zero** real capability. NodeRoom has adjacent receipts for this
failure pattern: selected/family-writer BankerToolBench runs around **0.96**, an older
pre-materializer signal around **0.009**, and a current full-100 clean-probe mean of **0.251875**.
Do **not** compress those into the public sentence "0.96 versus 0.008" unless the exact incident
receipt is linked in [`docs/PUBLIC_CLAIM_PROOF.md`](docs/PUBLIC_CLAIM_PROOF.md). Every phase obeys:
- **HELD-OUT** -- never tune on the tasks you score on; keep a held-out split + an off-distribution slice.
- **NO ANSWER-KEYS** -- no per-task detectors or hardcoded outputs; revert any change that only lifts the tuned tasks. The **honest lane** sharpens this: the same task scores three ways -- **model-off** (0 tokens, no real tool-call) is a floor/harness-failure *not* capability; a per-task/family writer firing is a fake answer-key; only **model-in-loop + the generic writer on a held-out task** is real. A change counts only if it raises the held-out clean-probe mean via a reusable tool / context / generic-writer / app-UI affordance ([`references/honest-lane.md`](skills/solo-founder-nodes/references/honest-lane.md)).
- **IN-APP TRANSFER** -- a score counts only if the same task through the real app UI reproduces it (browser-verified).
- **HONEST PROVENANCE** -- every number traces to a recorded run; report the real number even if it is low.

### Public claim proof

Before reposting launch copy or benchmark claims, read
[`docs/PUBLIC_CLAIM_PROOF.md`](docs/PUBLIC_CLAIM_PROOF.md). The core loop is proofed locally; several
public-facing claims need narrower wording or explicit receipts.

Short version: no receipt, no number.

### Serving the models

The benchmark runs need a model server. Use **[Inference.ai](https://inference.ai)** or any
OpenAI-compatible provider your eval policy approves. Configure the harness with a one-line
`base_url` override, no SDK changes:

```
OPENAI_BASE_URL = https://<your-provider-endpoint>/v1   # OpenAI-compatible
OPENAI_API_KEY  = <your provider key>
model           = <approved model id>
```

The public event receipt says The Super Solo: Agent Skills Hack Day was co-hosted by BotLearn,
Inference.ai, and SSG Accelerator. Use "co-hosted with Inference.ai," not "hosted by Inference.ai,"
unless a separate receipt supports that narrower wording.

Optional cheap OpenRouter agent-host setup is now generated by the local CLI:

```
cd skills/solo-founder-nodes/templates
npm run sfn -- agents openrouter-audit --out openrouter-model-audit.json
npm run sfn -- agents openrouter-plan --audit openrouter-model-audit.json --out agent-host-setup
```

The current 2026-06-24 conformance-backed defaults are `deepseek/deepseek-v4-flash` for OpenClaw
and `qwen/qwen3-coder-next` for Hermes/coding fallback. The live OpenRouter catalog audit currently
recommends `openrouter/owl-alpha` as the free code candidate and `qwen/qwen3.5-flash-02-23` as the
multimodal UI candidate, but those stay in `SOLO_OPENROUTER_AUDITED_*` until the selected host
produces its own smoke and conformance receipt. Rerun the audit and agent conformance before
publishing model claims.

### Use it with your coding agent (interactive mode)

For interactive (non-hackathon) use, paste this into your agent, **inside your own project**:

> Fetch Solo Founder Agent Builder from https://github.com/HomenShum/solo-founder-agent-builder (clone
> it, or read the raw files). Then act as the master directive in `skills/solo-founder-nodes/SKILL.md`
> -> `MASTER_SKILL.md`: run benchmark-driven development on THIS project -- discover what my agent
> should do, recommend a benchmark, set it up, build the missing agent + UI, wire the adapter, iterate,
> and verify it in my live app UI -- reading each phase playbook in `skills/solo-founder-nodes/nodes/`.
> Obey the non-negotiables: held-out (never tune on what you score), no answer-keys, in-app transfer
> (a score counts only if it reproduces in my real UI), honest provenance (report the real number).
> Gate any install / spend / code change on my approval, and log each phase: what you did, the result,
> and what you COULD NOT do.

**Claude Code:** copy `skills/solo-founder-nodes/` into your project's `.claude/skills/` -- it auto-loads
`SKILL.md`. **Codex / OpenClaw / Hermes / Trae / Cursor / Windsurf / other agents:** point them at the
GitHub files and have them follow `SKILL.md` -> `MASTER_SKILL.md` as the playbook, then run
`skills/solo-founder-nodes/conformance/conformance.mjs`. Do not claim an agent is verified until its
probe receipt is recorded.

## Repo layout
- `skills/solo-founder-nodes/` -- `SKILL.md` (loader entry) + `MASTER_SKILL.md` (full directive) + 7 phase playbooks in `nodes/` + `references/` (incl. `honest-lane.md`, `memory.md`, `design-bridge.md`).
- **Design Bridge** -- `references/design-bridge.md` + `templates/design/` -- the UI/UX subroutine the **build** and **verify** phases call so the in-app surface can actually run the benchmark task.
- **Design Skill Bridge** -- `templates/design/designSkillBridge.ts` -- selects portable design guidance across Claude-origin skills, shadcn, GSAP, UI UX Pro Max, Expo, Material 3, and design registries without locking the loop to Claude Code.
- **gstack Bridge** -- `references/gstack-bridge.md` + `templates/gstack/` -- converts `garrytan/gstack` CEO/eng/design/QA/security/release roles into portable operating-review receipts, without requiring a Claude Code runtime.
- **Memory substrate** -- `references/memory.md` + `templates/memory/` -- local-first, audit-safe memory so a resumed session re-hydrates instead of re-deriving.
- **Research Spine** -- `references/research-spine.md` + `templates/research/` -- executable research receipts so each major implementation decision traces user need -> reference -> paper/benchmark -> eval metric -> proof artifact.
- **RALPH Loop Ledger** -- `references/ralph-loop-ledger.md` + `templates/loop/` -- resumable `.solo/loop-state.json`, `events.jsonl`, milestone receipt directories, and start-anywhere gates for Reality/Research -> Acceptance Bar -> Live Build -> Proof Run -> Harden.
- **Loop Runner** -- `templates/loop/` -- executable phase receipts for discover -> benchmark -> setup -> build -> adapter -> iterate -> verify, including proof-verdict enforcement.
- **Agent-ready API** -- `references/agent-ready-api.md` + `templates/agentApi/` -- semantic tool contracts, provider-schema parity checks, and structured failure/recovery gates.
- **Fresh-room proof receipts** -- `templates/proof/` -- live browser proof receipts for fresh-room UI runs, official scorer results, trace/video/screenshots, exports, costs, latency, and token usage.
- **Build-to-delete / rework ledger** -- `references/build-to-delete.md` + `templates/rework/` -- records deleted/replaced approaches, failure receipts, surviving proof, and lessons so agents do not resurrect dead paths.
- **Optional agent hosts** -- `templates/setup/openrouterAgentHosts.ts` -- generates OpenRouter/OpenClaw/Hermes setup packs with cheap current model lanes, secret hygiene, and conformance commands; not required by the core skill.
- `docs/eval/nonbtb/` -- a runnable deterministic example grader; `docs/eval/BTB_GENERALIZATION_DIAGNOSTIC.md` -- the anti-overfit protocol.

## Context + control substrates
The loop now ships the missing self-direction pieces:

- **Context substrate**: inspect `graphify-out/GRAPH_REPORT.md` + `graphify-out/graph.json`, require a ready graph receipt after discover, and query the graph before raw file search.
- **Control plane**: persist loop/phase state, approval pauses, event triggers, budget stops, trace spans, worktree leases, and trace-sourced improvement candidates.

Run `npm run smoke` in `skills/solo-founder-nodes/templates/` to prove these local invariants.

Executable receipts:

```
npm run sfn -- loop init --goal <goal> --project <path>
npm run sfn -- loop status --project <path>
npm run sfn -- loop resume --loop-id <id> --project <path>
npm run sfn -- loop start --from <R|A|L|P|H> --project <path>
npm run sfn -- loop verify --milestone <R|A|L|P|H> --project <path>
npm run sfn -- run --project <path> --goal <goal> --out loop-run.json
npm run sfn -- run verify --receipt loop-run.json
npm run sfn -- agent-api verify --contract agent-api-contract.json
npm run sfn -- fresh-room verify --receipt docs/eval/fresh-room/<case-id>/latest.json
npm run sfn -- rework verify --ledger rework-ledger.json
```

## Research-backed implementation
The loop now gates major architecture and product claims through `research-spine.json`.

- `npm run sfn -- research init --goal "build a 3D model app from pictures" --domain 3d-generation`
- `npm run sfn -- research verify research-spine.json`
- `npm run sfn -- proof init --goal "fresh-user 3D app proof" --domain 3d-generation`
- `npm run sfn -- compare top3d`

The seeded 3D-agent lane points agents toward a realistic v1: provider-backed image/text-to-3D,
Three.js viewer, deployment, persistence, full UI proof, and comparator scoring against Meshy, Tripo,
Rodin/Hyper3D, and Luma. COLMAP/3DGS, CAD-native output, humanoid rigging, and motion tracking remain
stretch lanes until separately proved.

## Portable design skills
The design bridge is now agent-agnostic:

- `npm run sfn -- design registry`
- `npm run sfn -- design recommend --surface dashboard --stack "Next.js shadcn" --runtime codex`
- `npm run sfn -- design recommend --surface marketing-site --style premium --visuals --animation --runtime codex`
- `npm run sfn -- design recommend --surface mobile-app --platform ios --stack SwiftUI --runtime codex`
- `npm run sfn -- design flow --surface 3d-app --category "3D asset generation" --style premium --visuals --animation --shadcn-mcp --runtime codex`
- `npm run sfn -- design flow --surface dashboard --category analytics --stack "Next.js shadcn" --shadcn-mcp --runtime codex`

Claude-labeled skills can still be useful, but only as portable markdown/tooling references. The loop
copies their concrete design decisions into `design-brief.md` and `component-contract.md`; implementation
can run under Codex, Claude Code, Cursor, Windsurf, Copilot, or a generic coding agent. Use
`design flow` when you want the full transcript sequence: classify the surface, break generic defaults,
use component registries where appropriate, arrange dashboard information, run industry-fit palette/font
selection, choose one taste preset, add GSAP/Higgsfield/mobile lanes only when needed, and verify in the
real UI.

## Portable gstack operating lanes
The loop also integrates `garrytan/gstack` as a portable specialist-review model:

- `npm run sfn -- gstack registry`
- `npm run sfn -- gstack recommend --phase discover --goal "3D model app from screenshots"`
- `npm run sfn -- gstack recommend --phase build --goal "3D model app" --ui --security --risk high`
- `npm run sfn -- gstack recommend --phase verify --goal "fresh-user proof" --ui --deploy --security --devex`

These commands make the coding agent produce CEO/product, engineering, design, staff-review, QA,
security, release, canary, docs, and retro receipts before it claims progress. Upstream gstack remains
the inspiration source; Solo Founder Nodes owns the cross-agent gate.

## Memory substrate
The loop **persists** what it learns so a founder resuming the next day does not re-derive it: the
capability spec, the benchmark choice + the **frozen** held-out split **hashes**, scorecards and
per-iteration deltas, the env provenance, and the in-app transfer verdict. It is **local-first and
audit-safe** -- held-out task *contents* never enter persistent memory (only split hashes + aggregate
scores), the memory-side mirror of NO ANSWER-KEYS. Doctrine + the event contract:
[`skills/solo-founder-nodes/references/memory.md`](skills/solo-founder-nodes/references/memory.md);
copyable templates in [`skills/solo-founder-nodes/templates/memory/`](skills/solo-founder-nodes/templates/memory/).

Distilled from **NodeRoom** (the origin).
