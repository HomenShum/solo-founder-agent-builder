# Preceptor Review

## Why this exists

Don't frame the reviewer only as a "roast" persona. For engineering quality, use **preceptor review**: a senior engineer who teaches, names the failure mode, and requires a cleaner structure.

This matches the goal: AI can build fast, but the system must simulate the mentorship loop a junior engineer gets from a senior engineer.

## Council members

```text
Preceptor Council
  ├── Staff engineer
  │   Checks boundaries, file ownership, maintainability.
  │
  ├── Product engineer
  │   Checks user workflow, UI clarity, product taste.
  │
  ├── Domain expert
  │   Checks whether the artifact is professionally acceptable.
  │
  ├── Security/privacy reviewer
  │   Checks data boundaries, secrets, unsafe actions.
  │
  ├── QA/eval reviewer
  │   Checks proof gates, negative fixtures, anti-shallow QA.
  │
  └── Contrarian
      Checks sycophancy, overclaiming, unnecessary complexity.
```

## When it runs

- **Before Live Build** — reviews the plan, not just the output
- **Before final pass** — reviews the completed work

## Required output

```text
.solo/reviews/preceptor-review.md
.solo/reviews/preceptor-review.json
```

Schema: [`templates/reviews/preceptor-review.schema.json`](../templates/reviews/preceptor-review.schema.json)

## Review must include

```text
approved direction
required simplifications
architecture risks
bad abstraction risks
files that look like god objects
missing tests/evals
rejected options
```

## The Hanselman principle

Scott Hanselman's point maps cleanly: AI does not remove engineering craft; it increases the need for SDLC, mentorship, fundamentals, and verification.

> **The model writes code. The harness forces architecture, research, proof, and maintainability.**

The preceptor review is how the harness simulates mentorship. It is not a rubber stamp. If the review finds god objects, bad abstractions, or missing tests, the agent must fix them before claiming completion.


## Coordinating reviews across live jobs

When many jobs are underway, the [Auto Follow Up skill](../../auto-follow-up/SKILL.md)
can act as the coordinator: relay this checklist and actionable findings to the current writer,
then obtain a new independent receipt against the corrected revision. One reviewer approval
never covers an unreviewed later revision; coordination and verification do not authorize release.

## Choosing and coordinating reviewers

For a multi-engine lane, use the public Agent Skills
[coordination protocol](https://github.com/homenshum-cheiron/agent-skills/blob/51051f40a7d8d83df505ca2f66a57b4a3a746528/skills/dual-engine-delegation/references/coordination-protocol.md)
and [tiered routing](https://github.com/homenshum-cheiron/agent-skills/blob/51051f40a7d8d83df505ca2f66a57b4a3a746528/skills/budget-aware-routing/references/tiered-routing.md).
These pinned references are optional operating guidance, not a second control plane, an installed
router, or permission to start a model or use its account.

- **Pick by task and risk.** Use a small listed model for read-only discovery, a suitable executor for
  changes, independent reviewers when judgment matters, and stronger review only when warranted by
  the agreed gate. Do not add a costly review tier to a trivial task a deterministic check can settle.
  This does not waive the existing independent completion or domain proof gates.
- **Bind capacity to identity.** Discover supported models and effort, confirmed subscription login,
  project/account/environment scope, usage windows and reset times with a recent sanctioned reading.
  Treat unknown capacity as unknown, not zero. Invalidate stale usage when the account changes or the
  window expires. Keep personal and employer account pools separate. Failover is allowed only
  within the same explicitly approved project and account pool after a verified plan limit. Do not let inherited API keys, endpoint
  overrides, or paid routes silently substitute for an included subscription. Reserve verification
  capacity before starting; stop if a required gate cannot fit the authorized budget.
- **Protect the artifact.** Keep one writer per artifact in isolated worktrees, reviewers read-only in
  separate contexts. Freeze the exact revision and acceptance criteria, run checks, then bind every
  required verdict to that revision. Repair verified failures and invalidate superseded reviews;
  unknown, stale, missing or interrupted evidence cannot count as PASS.
- **Finish within authority.** Verify the real user path when applicable using the approved target
  and scope; otherwise state what is not run. Record design choices and alternatives, exact revision,
  evidence, and the next action. Obtain required approval before any action that needs it, including
  new spending, new access, disclosure, merge, publication or deployment. No review verdict overrides
  the [founder autonomy policy](autonomy.md), host permissions, or a release hold. Integrate verified
  independent changes one at a time, rerun combined checks, and stop at the actual gate.
