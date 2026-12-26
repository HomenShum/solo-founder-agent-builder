# Worked example (synthetic)

A team asks for one coordinator from 09:00 to 21:00 UTC to keep three independent tasks moving. An existing five-minute routine is owner-authorized and there are two implementation slots. No paid runs, production actions, or release sends are authorized.

| Lane | Observation at 09:05 UTC | Decision |
|---|---|---|
| Importer | Exact job A is still running on revision A1 | Keep its writer; no restart. |
| Dashboard | Writer stopped at B2; a reviewer only tested B1 | Candidate, not verified. Request independent B2 review on the configured test, before any release. |
| Report | Job C's host is unreachable; last heartbeat old | Unknown, not dead. Retry read-only once at the next due time. A replacement must wait for proof of termination and reconciliation. |

A callback for B1 arrives again. Record it as stale and duplicate; no new work. The coordinator resolves a read-only query on another eligible lane while Report is blocked. At 09:35 the host returns and shows C has stopped with an uncommitted patch. Preserve its diff, re-check authority and assign only one writer to resume. A subsequent reviewer finds a counterexample in B2, which the original Dashboard writer repairs in B3. A fresh B3 receipt is needed.

If all accepted artifacts are verified by 12:15, stop this routine then; if not, stop by 21:00 and report the last observed progress, remaining blockers, and one next action for each open lane. No inference is made about jobs between checkpoints or releases after review. All dates, revisions, and outcomes above illustrate the method, not measured results.
