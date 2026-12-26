# Portable checkpoint contract

Store this in a private task-owned location, not a public issue or skill repository. Use the smallest working set and link the rest. A durable record supports reconciliation; it does not enforce ownership or attest that a host is live.

| Scope | Required fields |
|---|---|
| Routine | owner, routine ID, start and expiry with zone, cadence or supported events, approved scope, concurrency/cost/retry limits, last check, next check, pause state |
| Lane | lane ID, outcome/acceptance, priority/dependencies, host and exact job ID, observed status/time/source, writer and artifact scope, base and tip or diff digest, pending decision, retries, last serviced/next due, single next action |
| Receipt | artifact revision or digest, check command, observed result, acceptance criterion, raw evidence handle, verdict (passed/failed/blocked/not run), reviewer session identity and review revision |
| Event | event ID, source, job ID, revision, observed time, deduplication and disposition |

Treat the checkpoint as a snapshot. Recheck the live state immediately before any write or resume; if ownership or termination cannot be verified, perform read-only preparation or block. Use the host's actual concurrency/fencing mechanisms when available. Do not invent a lease, force a handoff, or count a schedule as a successful run.

For Solo Founder work, keep pointers to each lane's existing `.solo/loop-state.json`,
`.solo/events.jsonl`, `.solo/receipts/` and `.solo/proof-verdict.json` (where present);
reuse its actual control-plane lease and approval records. This cross-project checkpoint
is an index of observed state, not a replacement for those records or a new lease system.

One wake:
- Read changes and due lanes, plus the latest scope/approval decision.
- Record actual status, assess gates, pick the next eligible independent lane and bounded action.
- Write a receipt or explicit blocked/not-run result. Advance the rotation cursor only when a lane is serviced.
- Stop or schedule the next wake using the existing routine; preserve a final checkpoint. No extra routine is needed for a duplicate event.
