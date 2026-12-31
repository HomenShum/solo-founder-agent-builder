---
name: auto-follow-up
description: "Use when asked to keep existing high-priority work moving across multiple sessions, hosts or projects during a bounded follow-up window. Reconcile real job states, preserve one writer, rotate eligible lanes, forward evidence and review findings, and stop or resume from verified checkpoints."
---
# Auto Follow Up

A lead agent is overseeing several jobs started at different times. One waits for a permission prompt, another is running, and a third claims completion without a current test receipt. Restarting the lot wastes work and risks competing writers. The job here is to coordinate existing work through a bounded series of wakes, not to create a second implementation team.

Use this skill when asked to "keep following up," "coordinate the agents," or "keep the high-priority
jobs moving while I'm away." If the work is one new product goal rather than several existing jobs,
use the [Solo Founder Nodes entry](../solo-founder-nodes/SKILL.md). When a lane already has a
[Solo control plane](../solo-founder-nodes/references/control-plane.md), consume its loop ID,
idempotent events, worktree lease and receipts; do not introduce a second control plane.

## 1. Establish authority and the clock

- Inventory active, waiting, blocked, completed and candidate jobs from the actual host and artifact state; use the authorized project scope. Exclude completed or superseded jobs, routine reminders and unrelated work.
- Record one coordinator, one outcome owner per lane, priority, dependencies, allowed actions, capacity, next eligible time, exact acceptance criteria and expiry with time zone. Read existing scheduled tasks before creating anything.
- Agree on a bounded schedule or supported event callback. For example, one owner-authorized check every five minutes for twelve hours, with a fixed end, concurrency limit and retry cap. These are example values: adapt to the task, host limits and resource budget. Reuse the existing routine rather than creating one per lane. Without durable scheduling capability, say what can actually continue and save a restart checkpoint.
- The coordinator monitors and hands off; it does not become a second writer. A role or prompt cannot grant permission, elevate a sandbox, change a budget, or approve a release.
- Before dispatch, use the [Preceptor routing and coordination guidance](../solo-founder-nodes/references/preceptor-review.md#choosing-and-coordinating-reviewers) to bind the lane to authorized project/account/environment and current usage scope. Reserve reviewer capacity without duplicating the product loop or importing another account's quota.

## 2. Reconcile on every wake

1. Read the full open-goal index in the checkpoint, current request and any changed authorization. Inspect the exact job/session ID, host status, current branch and artifact revision (or diff digest). A stale heartbeat, idle UI, or absent session listing is not proof of completion or termination.
2. Classify each due lane: running; waiting for a scoped decision; blocked; ready to resume; candidate awaiting verification; verified done; or unknown. Read only what is needed. Verify that callbacks belong to the exact current job and revision; deduplicate by event ID.
3. Running: leave it alone unless a concrete finding warrants a handoff. Waiting: read the exact permission prompt; approve only the specific action already authorized and in scope, otherwise ask or block that lane. Unknown: try bounded reconnection and read-only inspection; never start a duplicate or cancel a possibly live writer. Finished: prove the output before marking it done. Resume an interrupted lane only after verified termination, preserved partial artifacts, current authority and a free writer boundary.
4. Rank eligible work by deadline, impact and what it unblocks. Address a due handoff or recoverable blocker first, then rotate a bounded number of remaining lanes fairly. Record the last serviced and next due lane. For every unfinished goal, record an accountable next-action owner and live or queued work, assigning any missing owner/work in the same wake. Defer steps by queuing with an owner, not just noting them. For genuine hard gates, record an owner and the exact held condition/event instead of fabricating work. A team name alone is not ownership. Reconsider blocked claims for a safe, materially useful alternative within existing authority and retry limits, without repeatedly rescanning a genuine hard gate or starving independent work. Escalate repeated identical failure at the retry cap. If capacity is shared, defer lower-priority work rather than create conflicting sessions.

## 3. Send evidence, not activity

Use a durable, private checkpoint and short handoffs that name the source evidence, exact tip, next action and remaining gates. Keep the outcome progress and follow-up records in the existing [checkpoint contract](references/checkpoint.md): register the independent grader, recorder and destination before starting a measurement or detached job, and recover finished but uncollected results on every wake.

An implementation worker produces a candidate; an independent reviewer checks its exact revision against the agreed acceptance criteria and negative controls. Use the [Preceptor Review](../solo-founder-nodes/references/preceptor-review.md) as the senior-engineer checklist: scope/ownership, maintainability, product usability, domain correctness, security/privacy, evidence and simplification. Assign implementation, advisory and verification roles according to actual available agents; do not infer model identity or availability from a requested model name. Relay actionable findings to the writer and, where useful, another advisor for challenge. The writer corrects within scope and supplies a new receipt; the reviewer rechecks the changed tip. No new candidate gets credit from a stale proof. The coordinator confirms the final receipt and separate release permissions.

Judge progress against each agreed outcome, not a heartbeat, side artifact or unrelated work on the same ticket. Reserve capacity for the necessary next steps; run approved ready measurements and release handoffs only through their existing gates. Write substantive milestones, blockers, and material changes. If an open goal lacks a live/queued owner or material progress beyond the agreed stall threshold, record the exact blocker immediately and notify once outside quiet hours if the stall remains unresolved; quietly update only after any such stall has been reported and remains unchanged. Expire dated one-off instructions once their condition/time passes or a newer applicable rule supersedes them. Report candidate, verified, landed and deployed states separately; do not imply continuous execution from a schedule, a callback, or a launch acknowledgement.

## 4. Finish honestly

A lane stops when its accepted evidence is complete, the next action genuinely needs a person, its retry or cost limit is reached, or it is superseded. Preserve unfinished work, source handles and the single next safe action with its owner and queue disposition. On a verified finish or handoff record the outcome value/revision, time and next step. Independent eligible lanes keep moving.

Stop the whole routine when all lanes are done or blocked, the owner cancels, or the overall expiry is reached. Disable only the routine you own; don't kill unrelated or possibly active jobs. At the final check report what finished, what remains and why. Do not automatically extend the window, loosen approvals, install software or switch accounts/models. Use existing deadlines and event sources when polling would be pointless.

This is an operating method, not a scheduler, lock, host integration, or proof of continuous unattended execution. No live host or model benchmark is claimed.

## Companion material

- [Founder autonomy policy](../solo-founder-nodes/references/autonomy.md) — scope and hard stops.
- [Reflex RALPH](../solo-founder-nodes/references/reflex-ralph.md) — route a real defect without hot-patching active generations.
- [Fresh-context judge](../solo-founder-nodes/references/host-hooks-fresh-judge.md) — independent, durable proof.
- [Synthetic worked example](examples/worked.md) — the shape of a cross-project wake.
- [Offline exercise](evals/recover-and-rotate/instruction.md) — practice reconciling one synthetic checkpoint; the public sanity oracle proves only grader behavior, not agent competence. See [eval README](evals/README.md).
