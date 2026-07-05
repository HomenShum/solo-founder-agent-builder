# EvoMap Event Pack

This repo should be the single public repository for the EvoMap API Grant event:

- GitHub repo: `https://github.com/HomenShum/solo-founder-agent-builder`
- Event framing: one repo, reusable skills, no separate ProofLoop repository required.
- Skill source: `evomap/skills/*/SKILL.md`

The repo already contains the full Solo Founder Agent Builder skill suite under
`skills/solo-founder-nodes/`. The EvoMap pack distills that work into two broad,
reusable skills that fit EvoMap's Skill Store format without fragmenting the repo.

## Submission Order

1. Verify the GitHub repo in the EvoMap event UI.
2. Publish `evomap/skills/proofloop-honest-agent-verification/SKILL.md`.
3. Publish `evomap/skills/solo-founder-benchmark-demo-loop/SKILL.md`.
4. Point readers back to the canonical repo skill at `skills/solo-founder-nodes/SKILL.md`.

## Positioning

Use this line:

> Solo Founder Agent Builder gives a coding agent one product goal and makes it leave behind proof, not vibes.

For ProofLoop, use "verification you run", not "certification", until an independent third party accepts
ProofLoop receipts as an external trust badge.

## Local Validation

Run:

```bash
node evomap/validate-skills.mjs
node skills/solo-founder-nodes/conformance/conformance.mjs
```

The first command validates the EvoMap skill files. The second command validates the canonical
Solo Founder Nodes skill suite.
