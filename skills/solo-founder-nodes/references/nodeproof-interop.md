# NodeProof interoperability

Solo Founder Agent Builder directs work; NodeProof certifies claims. The boundary is intentionally asymmetric:

- .solo/ records the RALPH loop, events, blockers, budgets, and advisory proof verdict.
- .proofloop/ records validated imports, runner handoffs, independent gates, and promoted receipts.
- Solo never writes an authoritative NodeProof pass.

## Export

~~~bash
npm run sfn -- proofloop export \
  --project . \
  --out .solo/proofloop-interop.json \
  --program-id customer-workflow \
  --goal-id customer-workflow-v1 \
  --actor local-founder \
  --role owner \
  --agent-host codex \
  --tier local_ready \
  --boundary product_path

npm run sfn -- proofloop verify --file .solo/proofloop-interop.json --project .
npx proofloop solo ingest --file .solo/proofloop-interop.json --write-runner-plan
npx proofloop solo gate
~~~

The exporter hashes every receipt it names, discovers Git provenance, carries the current milestone and blockers, and emits advisory handoff tasks for incomplete work. It does not execute those tasks or grade them.

## Promote

The default .gitignore keeps .solo local. For a team claim, inspect the envelope and receipts, then force-add only the reviewed envelope, source verdict, and referenced receipt files on a dedicated evidence commit. Never publish a private receipt in a public repository.

After the independent GitHub gate returns nodeproof-ci.json, place the artifact inside the project and attach it explicitly:

~~~bash
npm run sfn -- proofloop export \
  --project . \
  --out .solo/proofloop-interop.json \
  --program-id customer-workflow \
  --goal-id customer-workflow-v1 \
  --actor local-founder \
  --role owner \
  --agent-host codex \
  --tier team_ready \
  --boundary product_path \
  --promotion-receipt .solo/promotions/nodeproof-ci.json
npx proofloop solo ingest --file .solo/proofloop-interop.json
npx proofloop solo gate
~~~

--promotion-receipt is repeatable. It accepts only NodeProof signed-trust receipt shapes and preserves their signed product candidate across evidence-only commits. Solo still treats the artifact as advisory input; NodeProof verifies its signature, key, repository, prior tier, boundary, goal, and candidate before promotion.

## Authority

local_ready can be derived locally. team_ready requires a clean-checkout nodeproof-ci receipt. certification_ready requires a signed hosted-trust-root receipt. Official claims also require the official scorer and candidate-before-evaluator ordering.

The NodeProof setup installs this skill once at .agents/skills/solo-founder-nodes; Claude Code uses a project wrapper in .claude/skills/solo-founder-nodes. NodeProof owns the single blocking Stop hook and composes the fresh-context judge into it, avoiding two independent relaunch loops.

No receipt, no claim. No independent receipt, no team or certification promotion.
