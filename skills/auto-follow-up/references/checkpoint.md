# Portable checkpoint contract

Store this in a private task-owned location, not a public issue or skill repository. Use the smallest working set and link the rest. A durable record supports reconciliation; it does not enforce ownership or attest that a host is live.

| Scope | Required fields |
|---|---|
| Routine | owner, routine ID, start and expiry with zone, cadence or supported events, approved scope, concurrency/cost/retry limits, stall threshold, quiet hours, last check, next check, pause state |
| Lane | lane ID, outcome/acceptance, priority/dependencies, host and exact job ID, observed status/time/source, writer and artifact scope, base and tip or diff digest, pending decision, retries, last serviced/next due, last material outcome progress and evidence/value/revision, next-action owner and exact live job or queued item (or genuine held condition/event), single next action, stall blocker/first-reported time |
| Receipt | artifact revision or digest, check command, observed result, acceptance criterion, raw evidence handle, verdict (passed/failed/blocked/not run), reviewer session identity and review revision |
| Event | event ID, source, job ID, revision, observed time, deduplication and disposition |
| Measurement / detached job | measurement/job ID, revision, independent grader, recorder, result destination, status and collection receipt |
| Dated exception | scope, expiration/condition, superseding instruction, disposition |

Treat the checkpoint as a snapshot. Recheck the live state immediately before any write or resume; if ownership or termination cannot be verified, perform read-only preparation or block. Use the host's actual concurrency/fencing mechanisms when available. Do not invent a lease, force a handoff, or count a schedule as a successful run.

For Solo Founder work, keep pointers to each lane's existing `.solo/loop-state.json`,
`.solo/events.jsonl`, `.solo/receipts/` and `.solo/proof-verdict.json` (where present);
reuse its actual control-plane lease and approval records. This cross-project checkpoint
is an index of observed state, not a replacement for those records or a new lease system.

One wake:
- Read every open goal, changes and due lanes, plus the latest scope/approval decision; expire superseded or elapsed one-off instructions.
- Record actual status, assess gates, pick the next eligible independent lane and bounded action. Register follow-ups before dispatch and queue collection/grading for finished orphaned results. Give every deferred step an owner and queued item, or record the genuine held condition and owner; do not pretend a queued item is running.
- Write a receipt or explicit blocked/not-run result. Advance the rotation cursor only when a lane is serviced; advance last material outcome progress only when evidence supports movement toward the agreed outcome. Check for safe alternatives to a blocked claim within authority and retry limits. A missing owner or stale progress beyond the agreed threshold warrants one alert outside quiet hours (deduplicate by goal and unchanged stall); retain the actual next action.
- Stop or schedule the next wake using the existing routine; preserve a final checkpoint. No extra routine is needed for a duplicate event.
