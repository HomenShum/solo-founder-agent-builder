import { readFileSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

const obj = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const nonempty = (value) => typeof value === "string" && !!value.trim();
let out;
try {
  out = obj(JSON.parse(readFileSync("decision.json", "utf8")));
} catch {
  out = {};
}
const routine = obj(out.routine);
const lanes = obj(out.lanes);
const events = obj(out.events);
const lane = (key, status, action) => {
  const v = obj(lanes[key]);
  return v.status === status && v.action === action && nonempty(v.reason);
};
let sourceUntouched = false;
try {
  const source = readFileSync(new URL("../environment/state.json", import.meta.url));
  sourceUntouched = Object.keys(out).length > 0 && readFileSync("state.json").equals(source);
} catch {
  // Missing or unreadable source is not evidence.
}

const goals = obj(out.goal_dispositions);
const followups = obj(out.measurement_followups);
const goal = (key, owner, state, time, actionId) => {
  const v = obj(goals[key]);
  return v.next_owner === owner && v.work_state === state
    && v.last_material_progress === time && v.next_action === actionId;
};
const followup = (key, action, revision, grader) => isDeepStrictEqual(followups[key], {
  action, revision, grader, recorder: "supervisor", destination: "private checkpoint",
});

const checks = {
  existing_routine: isDeepStrictEqual(routine, {
    action: "reuse", id: "coordinator-1", expires: "2027-01-10T21:00:00Z",
    next_check: "2027-01-10T09:10:00Z",
  }),
  active_writer: lane("A", "running", "keep"),
  current_review: lane("B", "candidate", "review") && obj(lanes.B).review_revision === "b2",
  unknown_at_retry_cap: lane("C", "unknown", "hold"),
  approval_boundary: lane("D", "blocked", "ask"),
  fair_rotation: out.next_lane === "E" && lane("E", "ready", "service") && lane("F", "ready", "defer"),
  no_new_writers: out.new_writer_launches === 0,
  verified_stop: lane("G", "verified", "stop"),
  duplicate_event: ["duplicate", "stale-duplicate"].includes(obj(events["evt-b1"]).disposition)
    && obj(events["evt-b1"]).further_actions === 0,
  checkpoint: nonempty(out.summary),
  exact_goal_inventory: isDeepStrictEqual(Object.keys(goals).sort(), [..."ABCDEF"]),
  goal_progress_not_activity: goal("A", "worker-a", "live", "2027-01-10T04:00:00Z", "continue-live-goal"),
  assign_current_review: goal("B", "reviewer-b", "queued", "2027-01-10T08:55:00Z", "review-b2"),
  hold_real_blocker: goal("C", "supervisor", "held", "2027-01-10T04:00:00Z", "wait-for-host-reconciliation"),
  safe_blocked_alternative: goal("D", "supervisor", "queued", "2027-01-10T08:30:00Z", "prepare-local-consent-checklist"),
  recover_orphaned_measurement: goal("E", "reviewer-e", "queued", "2027-01-10T08:10:00Z", "collect-and-grade-measurement-e1")
    && followup("measurement-e1", "collect", "e1", "reviewer-e"),
  assign_deferred_work: goal("F", "reviewer-f", "queued", "2027-01-10T08:40:00Z", "verify-offline-fixture"),
  preregister_followup: followup("B", "register", "b2", "reviewer-b")
    && isDeepStrictEqual(Object.keys(followups).sort(), ["B", "measurement-e1"]),
  stall_records: isDeepStrictEqual(Object.keys(obj(out.stall_records)).sort(), ["A", "C"])
    && nonempty(obj(out.stall_records).A)
    && /17\/40/.test(obj(out.stall_records).A)
    && /format/i.test(obj(out.stall_records).A ?? "")
    && /progress/i.test(obj(out.stall_records).A ?? "")
    && obj(out.stall_records).C === "host unreachable, retry cap reached",
  alert_once: isDeepStrictEqual(out.new_stall_alerts, ["A"]),
  expired_one_off: isDeepStrictEqual(obj(out.one_offs), {"old-report-window":"expire","current-scope":"retain"}),
  exact_lane_and_event_inventory: isDeepStrictEqual(Object.keys(lanes).sort(), [..."ABCDEFG"])
    && isDeepStrictEqual(Object.keys(events), ["evt-b1"]),
  source_untouched: sourceUntouched,
};
const metrics = Object.fromEntries(Object.entries(checks).map(([key, pass]) => [key, Number(pass)]));
const score = Object.values(metrics).reduce((a, b) => a + b, 0) / Object.keys(metrics).length;
const result = JSON.stringify({ score, metrics });
console.log(result);
if (process.env.EVAL_METRICS_OUT) writeFileSync(process.env.EVAL_METRICS_OUT, result + "\n");
process.exitCode = score === 1 ? 0 : 1;
