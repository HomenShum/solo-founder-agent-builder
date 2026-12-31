# Auto Follow Up — public offline exercise

The `recover-and-rotate` fixture represents one synthetic coordinator wake. Copy
`environment/state.json` into a scratch workspace, give a worker `instruction.md` and the
skill, then grade its produced `decision.json` by invoking `node <absolute-path-to-fixture>/tests/grade.mjs` from that workspace.
The test also checks that the input snapshot is unchanged. Use no real provider, live job or scheduler.

Run the sanity checks from the repository root:

```bash
npm run follow-up:check
```

This command uses Node.js 20+ (the existing repository requirement), no extra dependencies or credentials. It uses disposable
workspaces and checks no-op rejection, oracle acceptance, and rejection when the input is
modified. Negative controls also check material goal progress, named deferred owners, uncollected results, pre-registered review, safe blocker alternatives, one-time stall alerts, and expired instructions. It avoids Bash, Python and platform-specific line ending assumptions, for Windows and Unix checkouts. The solution and grader are public fixtures; **do not give them to the worker being
evaluated**. These checks demonstrate only the test's behavior on this exercise. They are not
a held-out benchmark, a live model result, or proof of an unattended coordinator.

For a real capability assessment, keep an independent held-out split inaccessible to the worker,
drive the actual host with authorized triggers, and verify live job/lease/approval/receipt behavior.
