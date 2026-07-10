import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  loadRalphLoop,
  ralphMilestones,
  ralphRequiredReceipts,
  type RalphMilestone,
  type SoloLoopRun,
} from "../loop/ralphLedger";

export const PROOFLOOP_SOLO_INTEROP_SCHEMA_ID = "proofloop-solo-interop-v1" as const;
export const PROOFLOOP_SOLO_INTEROP_SCHEMA_VERSION = 1 as const;
export const PROOFLOOP_SOLO_INTEROP_SCHEMA_DIGEST = "15c586031558b7cbc68623dc976c5e01f067a847e0dee2cf64970ede86e27ef9";
export const PROOFLOOP_SOLO_INTEROP_SCHEMA_RAW_FILE_SHA256 = "92f6f24a56f6e31e5d521f09b625d8714370ffa68ea094d340710c715fc901f2";

export const proofLoopInteropSchemaPath = fileURLToPath(
  new URL("./proofloop-solo-interop-v1.schema.json", import.meta.url),
);

const idPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/;
const sha256Pattern = /^[a-f0-9]{64}$/;
const gitShaPattern = /^[a-f0-9]{40,64}$/;
const actorRoles = ["owner", "contributor", "reviewer", "verifier", "agent"] as const;
const claimTiers = ["local_ready", "team_ready", "certification_ready"] as const;
const claimBoundaries = ["product_path", "proxy", "official"] as const;
const goalStatuses = ["not_started", "running", "blocked", "completed", "failed"] as const;
const blockerKinds = ["approval", "secret", "install", "budget", "missing_receipt", "verification", "conflict"] as const;
const sourceVerdictStatuses = ["advisory_pass", "advisory_fail", "blocked", "incomplete", "unknown"] as const;
const scorerKinds = ["deterministic", "official", "equivalent_judge"] as const;

type ActorRole = (typeof actorRoles)[number];
type ClaimTier = (typeof claimTiers)[number];
type ClaimBoundary = (typeof claimBoundaries)[number];
type GoalStatus = (typeof goalStatuses)[number];
type BlockerKind = (typeof blockerKinds)[number];
type SourceVerdictStatus = (typeof sourceVerdictStatuses)[number];
type ScorerKind = (typeof scorerKinds)[number];

export type ProofLoopInteropReceipt = {
  id: string;
  kind: string;
  path: string;
  sha256: string;
  producer: string;
  createdAt: string;
  visibility: "private" | "team" | "public";
  required: boolean;
  verifier?: string;
};

export type ProofLoopInteropHandoffTask = {
  id: string;
  milestone: RalphMilestone;
  command: string;
  cwd?: string;
  estimatedCostUsd: number;
  timeoutMs?: number;
  dependsOn?: string[];
  requiredReceiptIds?: string[];
};

export type ProofLoopSoloInteropEnvelope = {
  schema: typeof PROOFLOOP_SOLO_INTEROP_SCHEMA_ID;
  schemaVersion: typeof PROOFLOOP_SOLO_INTEROP_SCHEMA_VERSION;
  contract: {
    owner: "NodeProof";
    schemaId: typeof PROOFLOOP_SOLO_INTEROP_SCHEMA_ID;
    schemaDigest: string;
  };
  programId: string;
  goal: {
    goalId: string;
    parentGoalId?: string;
    loopId: string;
    text: string;
    currentMilestone: RalphMilestone;
    status: GoalStatus;
    resumeCommand?: string;
  };
  repository: GitRepositoryProvenance;
  actor: {
    actorId: string;
    role: ActorRole;
    agentHost: string;
    sessionId?: string;
  };
  claim: {
    text: string;
    tier: ClaimTier;
    boundary: ClaimBoundary;
  };
  receipts: ProofLoopInteropReceipt[];
  budget: {
    maxUsd: number;
    spentUsd: number;
    maxRuntimeMs?: number;
    maxModelCalls?: number;
  };
  sourceVerdict: {
    authority: "advisory";
    status: SourceVerdictStatus;
    path?: string;
    sha256?: string;
    reason?: string;
  };
  blockers?: Array<{
    kind: BlockerKind;
    message: string;
    nextAction: string;
  }>;
  evaluation?: {
    candidateProducedAt?: string;
    evaluatorAccessedAt?: string;
    scorer?: {
      kind: ScorerKind;
      name: string;
      version: string;
      digest?: string;
    };
  };
  handoff?: {
    mode: "advisory";
    tasks: ProofLoopInteropHandoffTask[];
  };
  timestamps: {
    createdAt: string;
    exportedAt: string;
  };
  extensions?: Record<string, unknown>;
};

export type ExportProofLoopInteropInput = {
  projectPath: string;
  outFile: string;
  programId: string;
  goalId: string;
  parentGoalId?: string;
  actorId: string;
  role: string;
  agentHost: string;
  sessionId?: string;
  tier: string;
  boundary: string;
  maxUsd?: number;
  spentUsd?: number;
  /** Signed NodeProof CI or hosted receipts to carry into a higher-tier claim. */
  promotionReceiptPaths?: string[];
  includeHandoff?: boolean;
  now?: string;
};

export type ProofLoopInteropVerification = {
  ok: boolean;
  filePath: string;
  projectPath: string;
  checkedReceipts: number;
  errors: string[];
  warnings: string[];
};

type GitRepositoryProvenance = {
  repoUrl: string;
  baseCommit: string;
  candidateCommit: string;
  branch: string;
  dirty: boolean;
  worktreeId?: string;
};

type JsonObject = Record<string, unknown>;
type JsonSchema = Record<string, unknown>;

export function exportProofLoopInterop(input: ExportProofLoopInteropInput): ProofLoopSoloInteropEnvelope {
  const projectPath = requireDirectory(input.projectPath, "project");
  const outFile = isAbsolute(input.outFile) ? resolve(input.outFile) : resolve(projectPath, input.outFile);
  const { loop, paths } = loadRalphLoop(projectPath);
  assertDurableLoop(loop);
  const exportedAt = requireDateTime(input.now ?? new Date().toISOString(), "exportedAt");
  const actorId = normalizeProvenanceId(input.actorId, "actor");
  const role = requireEnum(normalizeEnum(input.role), actorRoles, "role");
  const agentHost = normalizeAgentHost(input.agentHost);
  const sessionId = input.sessionId ? normalizeProvenanceId(input.sessionId, "session") : undefined;
  const tier = requireEnum(normalizeEnum(input.tier), claimTiers, "tier");
  const boundary = requireEnum(normalizeEnum(input.boundary), claimBoundaries, "boundary");
  const programId = requireId(input.programId, "program-id");
  const goalId = requireId(input.goalId, "goal-id");
  const parentGoalId = input.parentGoalId ? requireId(input.parentGoalId, "parent-goal-id") : undefined;

  const collected = collectReceipts(projectPath, paths.soloDir, loop);
  const promotion = collectPromotionReceipts(
    projectPath,
    paths.soloDir,
    input.promotionReceiptPaths ?? [],
  );
  const receiptsByPath = new Map(collected.receipts.map((receipt) => [receipt.path, receipt]));
  for (const receipt of promotion.receipts) receiptsByPath.set(receipt.path, receipt);
  const source = readSourceVerdict(projectPath, paths.proofVerdictPath, loop.status);
  const durableBudget = loop.budgets as SoloLoopRun["budgets"] & { spentUsd?: number };
  const maxUsd = requireMoney(
    input.maxUsd ?? durableBudget.maxUsd ?? collected.costBudget.maxUsd ?? 0,
    "max-usd",
  );
  const spentUsd = requireMoney(
    input.spentUsd ?? durableBudget.spentUsd ?? collected.costBudget.spentUsd ?? 0,
    "spent-usd",
  );
  const currentState = loop.milestones[loop.currentMilestone];
  const blockers = dedupeBlockers([
    ...collectDurableBlockers(loop),
    ...collected.missingReceiptBlockers,
  ]);

  const envelope: ProofLoopSoloInteropEnvelope = {
    schema: PROOFLOOP_SOLO_INTEROP_SCHEMA_ID,
    schemaVersion: PROOFLOOP_SOLO_INTEROP_SCHEMA_VERSION,
    contract: {
      owner: "NodeProof",
      schemaId: PROOFLOOP_SOLO_INTEROP_SCHEMA_ID,
      schemaDigest: PROOFLOOP_SOLO_INTEROP_SCHEMA_DIGEST,
    },
    programId,
    goal: {
      goalId,
      ...(parentGoalId ? { parentGoalId } : {}),
      loopId: requireId(loop.loopId, "durable loop-id"),
      text: requireBoundedString(loop.goal, "durable goal", 10_000),
      currentMilestone: requireEnum(loop.currentMilestone, ralphMilestones, "durable current milestone"),
      status: requireEnum(loop.status, goalStatuses, "durable loop status"),
      ...(nonEmptyBoundedString(currentState.resumeCommand, 4_000)
        ? { resumeCommand: currentState.resumeCommand!.trim() }
        : {}),
    },
    repository: discoverGitRepository(projectPath, promotion.candidateCommit),
    actor: {
      actorId,
      role,
      agentHost,
      ...(sessionId ? { sessionId } : {}),
    },
    claim: {
      text: requireBoundedString(loop.goal, "claim text", 10_000),
      tier,
      boundary,
    },
    receipts: [...receiptsByPath.values()],
    budget: {
      maxUsd,
      spentUsd,
      ...(durableBudget.maxRuntimeMs === undefined
        ? {}
        : { maxRuntimeMs: requireNonNegativeInteger(durableBudget.maxRuntimeMs, "durable maxRuntimeMs") }),
      ...(durableBudget.maxModelCalls === undefined
        ? {}
        : { maxModelCalls: requireNonNegativeInteger(durableBudget.maxModelCalls, "durable maxModelCalls") }),
    },
    sourceVerdict: source.sourceVerdict,
    ...(blockers.length > 0 ? { blockers } : {}),
    ...(source.evaluation ? { evaluation: source.evaluation } : {}),
    ...(input.includeHandoff === false ? {} : { handoff: makeAdvisoryHandoff(loop) }),
    timestamps: {
      createdAt: requireDateTime(loop.createdAt, "durable createdAt"),
      exportedAt,
    },
  };

  const preflight = verifyEnvelopeValue(envelope, projectPath, outFile);
  if (!preflight.ok) {
    throw new Error(`ProofLoop interop export rejected: ${preflight.errors.join("; ")}`);
  }

  writeEnvelope(outFile, envelope);

  // Writing inside the repository can change dirty state. Capture the stabilized state,
  // then rewrite once so the envelope describes the bytes visible to the verifier.
  envelope.repository = discoverGitRepository(projectPath, promotion.candidateCommit);
  writeEnvelope(outFile, envelope);
  const stabilizedRepository = discoverGitRepository(projectPath, promotion.candidateCommit);
  if (JSON.stringify(stabilizedRepository) !== JSON.stringify(envelope.repository)) {
    envelope.repository = stabilizedRepository;
    writeEnvelope(outFile, envelope);
  }

  const verification = verifyProofLoopInterop({ filePath: outFile, projectPath });
  if (!verification.ok) {
    throw new Error(`ProofLoop interop export verification failed: ${verification.errors.join("; ")}`);
  }
  return envelope;
}

export function verifyProofLoopInterop(input: {
  filePath: string;
  projectPath: string;
}): ProofLoopInteropVerification {
  const projectPath = resolve(input.projectPath);
  const filePath = isAbsolute(input.filePath) ? resolve(input.filePath) : resolve(projectPath, input.filePath);
  const warnings: string[] = [];
  if (!existsSync(filePath)) {
    return {
      ok: false,
      filePath,
      projectPath,
      checkedReceipts: 0,
      errors: [`missing interop envelope: ${filePath}`],
      warnings,
    };
  }

  let value: unknown;
  try {
    value = JSON.parse(readFileSync(filePath, "utf8").replace(/^\uFEFF/, "")) as unknown;
  } catch (error) {
    return {
      ok: false,
      filePath,
      projectPath,
      checkedReceipts: 0,
      errors: [`invalid interop JSON: ${errorMessage(error)}`],
      warnings,
    };
  }
  return verifyEnvelopeValue(value, projectPath, filePath);
}

function verifyEnvelopeValue(value: unknown, projectPath: string, filePath: string): ProofLoopInteropVerification {
  const errors: string[] = [];
  const warnings: string[] = [];
  let schema: JsonSchema | undefined;
  try {
    schema = readPinnedSchema();
  } catch (error) {
    errors.push(`schema drift: ${errorMessage(error)}`);
  }
  if (schema) validateJsonSchema(value, schema, schema, "$", errors);
  detectForgedVerdictFields(value, errors);

  const envelope = asObject(value);
  if (!envelope) {
    errors.push("interop envelope must be an object");
    return result(errors, warnings, filePath, projectPath, 0);
  }

  const contract = asObject(envelope.contract);
  if (contract?.schemaDigest !== PROOFLOOP_SOLO_INTEROP_SCHEMA_DIGEST) {
    errors.push(
      `schema drift: contract.schemaDigest must be ${PROOFLOOP_SOLO_INTEROP_SCHEMA_DIGEST}`,
    );
  }

  let projectDirectory: string | undefined;
  try {
    projectDirectory = requireDirectory(projectPath, "project");
  } catch (error) {
    errors.push(errorMessage(error));
  }

  let checkedReceipts = 0;
  const receiptIds = new Set<string>();
  const receipts = Array.isArray(envelope.receipts) ? envelope.receipts : [];
  for (let index = 0; index < receipts.length; index++) {
    const receipt = asObject(receipts[index]);
    if (!receipt) continue;
    if (typeof receipt.id === "string") {
      if (receiptIds.has(receipt.id)) errors.push(`duplicate receipt id: ${receipt.id}`);
      receiptIds.add(receipt.id);
    }
    if (projectDirectory && typeof receipt.path === "string") {
      const verifiedPath = verifyRepoPath(projectDirectory, receipt.path, `receipts[${index}].path`, "file", errors);
      if (verifiedPath) {
        checkedReceipts++;
        if (typeof receipt.sha256 === "string") {
          const actual = sha256(readFileSync(verifiedPath));
          if (actual !== receipt.sha256) {
            errors.push(
              `receipt digest mismatch: ${String(receipt.id ?? index)} expected ${receipt.sha256}, got ${actual}`,
            );
          }
        }
      }
    }
  }

  const sourceVerdict = asObject(envelope.sourceVerdict);
  if (sourceVerdict) {
    const hasPath = typeof sourceVerdict.path === "string";
    const hasDigest = typeof sourceVerdict.sha256 === "string";
    if (hasPath !== hasDigest) {
      errors.push("sourceVerdict.path and sourceVerdict.sha256 must be supplied together");
    }
    if (
      (sourceVerdict.status === "advisory_pass" || sourceVerdict.status === "advisory_fail")
      && (!hasPath || !hasDigest)
    ) {
      errors.push(`${sourceVerdict.status} requires a hashed source verdict path`);
    }
    if (projectDirectory && hasPath) {
      const verdictPath = verifyRepoPath(projectDirectory, sourceVerdict.path as string, "sourceVerdict.path", "file", errors);
      if (verdictPath && hasDigest) {
        const actual = sha256(readFileSync(verdictPath));
        if (actual !== sourceVerdict.sha256) {
          errors.push(
            `source verdict digest mismatch: expected ${String(sourceVerdict.sha256)}, got ${actual}`,
          );
        }
      }
    }
  }

  const budget = asObject(envelope.budget);
  if (
    budget
    && typeof budget.maxUsd === "number"
    && typeof budget.spentUsd === "number"
    && budget.spentUsd > budget.maxUsd
  ) {
    errors.push(`budget overrun: spentUsd ${budget.spentUsd} exceeds maxUsd ${budget.maxUsd}`);
  }

  verifyOfficialScorerOrder(envelope.evaluation, errors);
  verifyHandoff(envelope.handoff, receiptIds, projectDirectory, errors);

  const repository = asObject(envelope.repository);
  if (projectDirectory && repository) {
    try {
      const current = discoverGitRepository(projectDirectory);
      let evidenceOnlyDescendant = false;
      if (
        typeof repository.candidateCommit === "string"
        && repository.candidateCommit !== current.candidateCommit
      ) {
        evidenceOnlyDescendant = isEvidenceOnlyPromotionDescendant(
          projectDirectory,
          repository.candidateCommit,
          current.candidateCommit,
        );
        if (!evidenceOnlyDescendant) {
          errors.push(
            `stale candidate SHA: envelope ${repository.candidateCommit}, repository HEAD ${current.candidateCommit}`,
          );
        }
      }
      if (!evidenceOnlyDescendant && typeof repository.baseCommit === "string" && repository.baseCommit !== current.baseCommit) {
        errors.push(`stale base SHA: envelope ${repository.baseCommit}, repository base ${current.baseCommit}`);
      }
      if (typeof repository.branch === "string" && repository.branch !== current.branch) {
        errors.push(`repository branch mismatch: envelope ${repository.branch}, current ${current.branch}`);
      }
      if (typeof repository.repoUrl === "string" && repository.repoUrl !== current.repoUrl) {
        errors.push(`repository URL mismatch: envelope ${repository.repoUrl}, current ${current.repoUrl}`);
      }
      if (!evidenceOnlyDescendant && typeof repository.dirty === "boolean" && repository.dirty !== current.dirty) {
        errors.push(`repository dirty-state mismatch: envelope ${repository.dirty}, current ${current.dirty}`);
      }
      if (
        typeof repository.baseCommit === "string"
        && gitShaPattern.test(repository.baseCommit)
        && typeof repository.candidateCommit === "string"
        && gitShaPattern.test(repository.candidateCommit)
        && !gitIsAncestor(projectDirectory, repository.baseCommit, repository.candidateCommit)
      ) {
        errors.push(
          `repository baseCommit ${repository.baseCommit} is not an ancestor of candidateCommit ${repository.candidateCommit}`,
        );
      }
    } catch (error) {
      errors.push(`repository verification failed: ${errorMessage(error)}`);
    }
  }

  return result(errors, warnings, filePath, projectPath, checkedReceipts);
}

function result(
  errors: string[],
  warnings: string[],
  filePath: string,
  projectPath: string,
  checkedReceipts: number,
): ProofLoopInteropVerification {
  return {
    ok: errors.length === 0,
    filePath: resolve(filePath),
    projectPath: resolve(projectPath),
    checkedReceipts,
    errors: [...new Set(errors)],
    warnings: [...new Set(warnings)],
  };
}

function collectReceipts(projectPath: string, soloDir: string, loop: SoloLoopRun) {
  const receipts: ProofLoopInteropReceipt[] = [];
  const missingReceiptBlockers: Array<{ kind: BlockerKind; message: string; nextAction: string }> = [];
  const seenPaths = new Set<string>();
  const costLedgers: unknown[] = [];

  for (const milestone of ralphMilestones) {
    const state = loop.milestones[milestone];
    if (!state || !Array.isArray(state.receipts)) {
      throw new Error(`durable loop state is missing receipts for milestone ${milestone}`);
    }
    for (const rawPath of state.receipts) {
      if (typeof rawPath !== "string" || rawPath.trim().length === 0) {
        throw new Error(`milestone ${milestone} contains an invalid receipt path`);
      }
      const resolved = resolveDurableReceiptPath(projectPath, soloDir, rawPath);
      if (!existsSync(resolved.absolutePath) || !statSync(resolved.absolutePath).isFile()) {
        missingReceiptBlockers.push({
          kind: "missing_receipt",
          message: `Milestone ${milestone} receipt is missing: ${resolved.relativePath}`,
          nextAction: state.resumeCommand ?? `npm run sfn -- loop start --from ${milestone}`,
        });
        continue;
      }
      const safePath = canonicalExistingRepoPath(projectPath, resolved.absolutePath);
      if (seenPaths.has(safePath)) continue;
      seenPaths.add(safePath);
      const bytes = readFileSync(resolved.absolutePath);
      const kind = receiptKind(safePath);
      if (kind === "cost-ledger") {
        try {
          costLedgers.push(JSON.parse(bytes.toString("utf8")) as unknown);
        } catch {
          // The receipt is still exported and hashed; malformed cost data is not trusted.
        }
      }
      receipts.push({
        id: `receipt-${sha256(Buffer.from(safePath, "utf8")).slice(0, 24)}`,
        kind,
        path: safePath,
        sha256: sha256(bytes),
        producer: "solo-founder-agent-builder",
        createdAt: receiptCreatedAt(loop, milestone, resolved.absolutePath),
        visibility: "private",
        required: ralphRequiredReceipts[milestone].some((required) => safePath.includes(required)),
      });
    }
  }

  return {
    receipts,
    missingReceiptBlockers,
    costBudget: discoverCostBudget(costLedgers),
  };
}

function collectPromotionReceipts(
  projectPath: string,
  soloDir: string,
  rawPaths: string[],
): { receipts: ProofLoopInteropReceipt[]; candidateCommit?: string } {
  if (rawPaths.length > 16) throw new Error("too many promotion receipts; maximum is 16");
  const receipts: ProofLoopInteropReceipt[] = [];
  const seen = new Set<string>();
  let candidateCommit: string | undefined;
  for (const rawPath of rawPaths) {
    if (typeof rawPath !== "string" || rawPath.trim().length === 0) {
      throw new Error("promotion receipt path must be a non-empty string");
    }
    const resolved = resolveDurableReceiptPath(projectPath, soloDir, rawPath);
    if (!existsSync(resolved.absolutePath) || !statSync(resolved.absolutePath).isFile()) {
      throw new Error(`promotion receipt is missing: ${resolved.relativePath}`);
    }
    const safePath = canonicalExistingRepoPath(projectPath, resolved.absolutePath);
    if (seen.has(safePath)) continue;
    seen.add(safePath);
    const bytes = readFileSync(resolved.absolutePath);
    let value: JsonObject | undefined;
    try {
      value = asObject(JSON.parse(bytes.toString("utf8")) as unknown);
    } catch {
      throw new Error(`promotion receipt is not valid JSON: ${safePath}`);
    }
    const payload = asObject(value?.payload);
    const issuer = asObject(payload?.issuer);
    if (value?.schema !== "proofloop-solo-trust-root-receipt-v1" || value.algorithm !== "Ed25519") {
      throw new Error(`promotion receipt has an unsupported trust schema: ${safePath}`);
    }
    const issuerKind = issuer?.kind;
    if (issuerKind !== "github-actions" && issuerKind !== "hosted-worker") {
      throw new Error(`promotion receipt has an unsupported issuer: ${safePath}`);
    }
    const kind = issuerKind === "github-actions" ? "nodeproof-ci" : "hosted-trust-root";
    const keyId = requireBoundedString(value.keyId, "promotion receipt keyId", 256);
    const signedCandidate = requireGitSha(payload?.candidateCommit, "promotion receipt candidateCommit");
    if (candidateCommit && candidateCommit !== signedCandidate) {
      throw new Error(`promotion receipts disagree on candidateCommit: ${candidateCommit} vs ${signedCandidate}`);
    }
    candidateCommit = signedCandidate;
    const issuedAt = isDateTime(payload?.issuedAt) ? payload!.issuedAt as string : statSync(resolved.absolutePath).mtime.toISOString();
    receipts.push({
      id: `receipt-${sha256(Buffer.from(safePath, "utf8")).slice(0, 24)}`,
      kind,
      path: safePath,
      sha256: sha256(bytes),
      producer: issuerKind,
      createdAt: issuedAt,
      visibility: "team",
      required: true,
      verifier: keyId,
    });
  }
  return { receipts, ...(candidateCommit ? { candidateCommit } : {}) };
}

function readSourceVerdict(
  projectPath: string,
  proofVerdictPath: string,
  loopStatus: SoloLoopRun["status"],
): {
  sourceVerdict: ProofLoopSoloInteropEnvelope["sourceVerdict"];
  evaluation?: ProofLoopSoloInteropEnvelope["evaluation"];
} {
  if (!existsSync(proofVerdictPath)) {
    return {
      sourceVerdict: {
        authority: "advisory",
        status: loopStatus === "blocked" ? "blocked" : loopStatus === "completed" ? "unknown" : "incomplete",
        reason: "Solo proof verdict is missing; NodeProof must derive the authoritative verdict.",
      },
    };
  }

  const relativePath = canonicalExistingRepoPath(projectPath, proofVerdictPath);
  const bytes = readFileSync(proofVerdictPath);
  let parsed: unknown;
  try {
    parsed = JSON.parse(bytes.toString("utf8")) as unknown;
  } catch {
    return {
      sourceVerdict: {
        authority: "advisory",
        status: "unknown",
        path: relativePath,
        sha256: sha256(bytes),
        reason: "Solo proof verdict is invalid JSON; no pass claim was exported.",
      },
    };
  }

  const verdict = asObject(parsed);
  const sourceVerdict: ProofLoopSoloInteropEnvelope["sourceVerdict"] = {
    authority: "advisory",
    status: deriveSourceVerdictStatus(verdict, loopStatus),
    path: relativePath,
    sha256: sha256(bytes),
  };
  const reason = deriveVerdictReason(verdict);
  if (reason) sourceVerdict.reason = reason;
  const evaluation = extractEvaluation(verdict);
  return { sourceVerdict, ...(evaluation ? { evaluation } : {}) };
}

function deriveSourceVerdictStatus(
  verdict: JsonObject | undefined,
  loopStatus: SoloLoopRun["status"],
): SourceVerdictStatus {
  if (!verdict) return "unknown";
  if (verdict.ok === true) return "advisory_pass";
  if (verdict.ok === false) return "advisory_fail";
  const status = typeof verdict.status === "string" ? normalizeEnum(verdict.status) : "";
  if (status === "blocked") return "blocked";
  if (["incomplete", "pending", "not_started", "not_run"].includes(status)) return "incomplete";
  if (["failed", "fail", "error"].includes(status)) return "advisory_fail";
  return loopStatus === "blocked" ? "blocked" : "unknown";
}

function deriveVerdictReason(verdict: JsonObject | undefined) {
  if (!verdict) return undefined;
  if (typeof verdict.reason === "string") return verdict.reason.trim().slice(0, 4_000) || undefined;
  if (Array.isArray(verdict.errors)) {
    const reason = verdict.errors.filter((entry): entry is string => typeof entry === "string").join("; ");
    return reason.slice(0, 4_000) || undefined;
  }
  return undefined;
}

function extractEvaluation(verdict: JsonObject | undefined): ProofLoopSoloInteropEnvelope["evaluation"] | undefined {
  const source = asObject(verdict?.evaluation);
  if (!source) return undefined;
  const evaluation: NonNullable<ProofLoopSoloInteropEnvelope["evaluation"]> = {};
  if (source.candidateProducedAt !== undefined) {
    evaluation.candidateProducedAt = requireDateTime(source.candidateProducedAt, "proof evaluation candidateProducedAt");
  }
  if (source.evaluatorAccessedAt !== undefined) {
    evaluation.evaluatorAccessedAt = requireDateTime(source.evaluatorAccessedAt, "proof evaluation evaluatorAccessedAt");
  }
  if (source.scorer !== undefined) {
    const scorer = asObject(source.scorer);
    if (!scorer) throw new Error("proof evaluation scorer must be an object");
    evaluation.scorer = {
      kind: requireEnum(normalizeEnum(scorer.kind), scorerKinds, "proof evaluation scorer kind"),
      name: requireBoundedString(scorer.name, "proof evaluation scorer name", 256),
      version: requireBoundedString(scorer.version, "proof evaluation scorer version", 256),
      ...(scorer.digest === undefined
        ? {}
        : { digest: requireSha256(scorer.digest, "proof evaluation scorer digest") }),
    };
  }
  return Object.keys(evaluation).length > 0 ? evaluation : undefined;
}

function collectDurableBlockers(loop: SoloLoopRun) {
  const blockers: Array<{ kind: BlockerKind; message: string; nextAction: string }> = [];
  for (const milestone of ralphMilestones) {
    const blockedOn = loop.milestones[milestone]?.blockedOn;
    if (!blockedOn) continue;
    blockers.push({
      kind: requireEnum(blockedOn.kind, blockerKinds, `milestone ${milestone} blocker kind`),
      message: requireBoundedString(blockedOn.message, `milestone ${milestone} blocker message`, 4_000),
      nextAction: requireBoundedString(blockedOn.nextAction, `milestone ${milestone} blocker nextAction`, 4_000),
    });
  }
  return blockers;
}

function dedupeBlockers(blockers: Array<{ kind: BlockerKind; message: string; nextAction: string }>) {
  const seen = new Set<string>();
  return blockers.filter((blocker) => {
    const key = `${blocker.kind}\u0000${blocker.message}\u0000${blocker.nextAction}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function makeAdvisoryHandoff(loop: SoloLoopRun): NonNullable<ProofLoopSoloInteropEnvelope["handoff"]> {
  const tasks: ProofLoopInteropHandoffTask[] = [];
  let previousTaskId: string | undefined;
  for (const milestone of ralphMilestones) {
    const state = loop.milestones[milestone];
    if (state.status === "completed") continue;
    const id = `handoff-${milestone.toLowerCase()}`;
    const command = nonEmptyBoundedString(state.resumeCommand, 4_000)
      ? state.resumeCommand!.trim()
      : `npm run sfn -- loop start --from ${milestone}`;
    tasks.push({
      id,
      milestone,
      command,
      cwd: ".",
      estimatedCostUsd: 0,
      ...(previousTaskId ? { dependsOn: [previousTaskId] } : {}),
    });
    previousTaskId = id;
  }
  return { mode: "advisory", tasks };
}

function discoverGitRepository(projectPath: string, candidateOverride?: string): GitRepositoryProvenance {
  gitOutput(projectPath, ["rev-parse", "--is-inside-work-tree"]);
  const currentHead = gitOutput(projectPath, ["rev-parse", "HEAD"]).toLowerCase();
  const candidateCommit = candidateOverride?.toLowerCase() ?? currentHead;
  if (!gitShaPattern.test(candidateCommit)) throw new Error(`invalid git HEAD: ${candidateCommit}`);
  if (candidateOverride && !gitIsAncestor(projectPath, candidateCommit, currentHead)) {
    throw new Error(`promotion candidate ${candidateCommit} is not an ancestor of repository HEAD ${currentHead}`);
  }
  const branch = gitOutputOptional(projectPath, ["symbolic-ref", "--quiet", "--short", "HEAD"])
    ?? `detached-${candidateCommit.slice(0, 12)}`;
  const remoteNames = (gitOutputOptional(projectPath, ["remote"]) ?? "")
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const remote = remoteNames.includes("origin") ? "origin" : remoteNames[0];
  if (!remote) throw new Error("git repository has no configured remote URL");
  const repoUrl = gitOutputOptional(projectPath, ["remote", "get-url", remote]);
  if (!repoUrl) throw new Error(`git remote '${remote}' has no URL`);

  const upstream = gitOutputOptional(projectPath, ["rev-parse", "--verify", "@{upstream}"]);
  const remoteHeadRef = gitOutputOptional(projectPath, ["symbolic-ref", "--quiet", `refs/remotes/${remote}/HEAD`]);
  const remoteHead = remoteHeadRef
    ? gitOutputOptional(projectPath, ["rev-parse", "--verify", remoteHeadRef])
    : undefined;
  const baseTarget = upstream ?? remoteHead;
  const baseCommit = baseTarget
    ? gitOutput(projectPath, ["merge-base", candidateCommit, baseTarget]).toLowerCase()
    : gitOutput(projectPath, ["rev-list", "--max-parents=0", "HEAD"])
      .split(/\r?\n/)
      .filter(Boolean)[0]?.toLowerCase();
  if (!baseCommit || !gitShaPattern.test(baseCommit)) throw new Error(`invalid git base commit: ${baseCommit ?? "missing"}`);

  const dirty = (gitOutputOptional(projectPath, ["status", "--porcelain=v1", "--untracked-files=all"]) ?? "").length > 0;
  return {
    repoUrl,
    baseCommit,
    candidateCommit,
    branch: requireBoundedString(branch, "git branch", 512),
    dirty,
    worktreeId: "wt-" + sha256(Buffer.from(realpathSync(projectPath), "utf8")).slice(0, 20),
  };
}

function gitOutput(projectPath: string, args: string[]) {
  const result = spawnSync("git", args, {
    cwd: projectPath,
    encoding: "utf8",
    windowsHide: true,
  });
  if (result.error || result.status !== 0) {
    const detail = (result.stderr || result.stdout || result.error?.message || "git command failed").trim();
    throw new Error(`git ${args.join(" ")} failed: ${detail}`);
  }
  return result.stdout.trim();
}

function gitOutputOptional(projectPath: string, args: string[]) {
  const result = spawnSync("git", args, {
    cwd: projectPath,
    encoding: "utf8",
    windowsHide: true,
  });
  if (result.error || result.status !== 0) return undefined;
  return result.stdout.trim() || undefined;
}

function gitIsAncestor(projectPath: string, ancestor: string, candidate: string) {
  const result = spawnSync("git", ["merge-base", "--is-ancestor", ancestor, candidate], {
    cwd: projectPath,
    encoding: "utf8",
    windowsHide: true,
  });
  return result.status === 0;
}

function isEvidenceOnlyPromotionDescendant(
  projectPath: string,
  candidateCommit: string,
  currentCommit: string,
) {
  if (!gitShaPattern.test(candidateCommit) || !gitIsAncestor(projectPath, candidateCommit, currentCommit)) return false;
  const changed = gitOutputOptional(projectPath, ["diff", "--name-only", "--diff-filter=ACDMRTUXB", `${candidateCommit}..${currentCommit}`]);
  if (!changed) return false;
  const paths = changed.split(/\r?\n/).map((path) => path.trim().replace(/\\/g, "/")).filter(Boolean);
  return paths.length > 0 && paths.every(isSoloPromotionStatePath);
}

function isSoloPromotionStatePath(pathInput: string) {
  const path = pathInput.replace(/\\/g, "/").replace(/^\.\//, "");
  return path === ".solo"
    || path.startsWith(".solo/")
    || path === ".proofloop/interop/solo"
    || path.startsWith(".proofloop/interop/solo/");
}

function verifyOfficialScorerOrder(value: unknown, errors: string[]) {
  const evaluation = asObject(value);
  const scorer = asObject(evaluation?.scorer);
  if (scorer?.kind !== "official") return;
  if (typeof evaluation?.candidateProducedAt !== "string" || typeof evaluation.evaluatorAccessedAt !== "string") {
    errors.push("official scorer-order violation: candidateProducedAt and evaluatorAccessedAt are required");
    return;
  }
  const producedAt = Date.parse(evaluation.candidateProducedAt);
  const accessedAt = Date.parse(evaluation.evaluatorAccessedAt);
  if (Number.isFinite(producedAt) && Number.isFinite(accessedAt) && producedAt >= accessedAt) {
    errors.push("official scorer-order violation: candidate must be produced before evaluator access");
  }
}

function verifyHandoff(
  value: unknown,
  receiptIds: Set<string>,
  projectPath: string | undefined,
  errors: string[],
) {
  const handoff = asObject(value);
  if (!handoff) return;
  const tasks = Array.isArray(handoff.tasks) ? handoff.tasks : [];
  const taskById = new Map<string, JsonObject>();
  for (let index = 0; index < tasks.length; index++) {
    const task = asObject(tasks[index]);
    if (!task || typeof task.id !== "string") continue;
    if (taskById.has(task.id)) errors.push(`malformed handoff dependency: duplicate task id ${task.id}`);
    taskById.set(task.id, task);
    if (projectPath && typeof task.cwd === "string") {
      verifyRepoPath(projectPath, task.cwd, `handoff.tasks[${index}].cwd`, "directory", errors);
    }
  }

  for (const [id, task] of taskById) {
    const dependencies = Array.isArray(task.dependsOn) ? task.dependsOn : [];
    for (const dependency of dependencies) {
      if (typeof dependency !== "string") continue;
      const dependencyTask = taskById.get(dependency);
      if (!dependencyTask) {
        errors.push(`malformed handoff dependency: task ${id} depends on missing task ${dependency}`);
      } else if (dependency === id) {
        errors.push(`malformed handoff dependency: task ${id} depends on itself`);
      } else if (
        typeof task.milestone === "string"
        && typeof dependencyTask.milestone === "string"
        && ralphMilestones.indexOf(dependencyTask.milestone as RalphMilestone)
          > ralphMilestones.indexOf(task.milestone as RalphMilestone)
      ) {
        errors.push(`malformed handoff dependency: task ${id} depends on later milestone ${dependency}`);
      }
    }
    const requiredReceiptIds = Array.isArray(task.requiredReceiptIds) ? task.requiredReceiptIds : [];
    for (const receiptId of requiredReceiptIds) {
      if (typeof receiptId === "string" && !receiptIds.has(receiptId)) {
        errors.push(`malformed handoff dependency: task ${id} requires missing receipt ${receiptId}`);
      }
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (id: string): boolean => {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    const task = taskById.get(id);
    const dependencies = Array.isArray(task?.dependsOn) ? task.dependsOn : [];
    for (const dependency of dependencies) {
      if (typeof dependency === "string" && taskById.has(dependency) && visit(dependency)) return true;
    }
    visiting.delete(id);
    visited.add(id);
    return false;
  };
  for (const id of taskById.keys()) {
    if (visit(id)) {
      errors.push(`malformed handoff dependency: cycle includes task ${id}`);
      break;
    }
  }
}

function detectForgedVerdictFields(value: unknown, errors: string[]) {
  const envelope = asObject(value);
  const sourceVerdict = asObject(envelope?.sourceVerdict);
  if (sourceVerdict?.authority !== undefined && sourceVerdict.authority !== "advisory") {
    errors.push(`forged authoritative verdict: sourceVerdict.authority is ${String(sourceVerdict.authority)}`);
  }
  if (
    typeof sourceVerdict?.status === "string"
    && !sourceVerdictStatuses.includes(sourceVerdict.status as SourceVerdictStatus)
  ) {
    errors.push(`forged authoritative verdict: sourceVerdict.status is ${sourceVerdict.status}`);
  }

  const walk = (entry: unknown, path: string) => {
    if (Array.isArray(entry)) {
      entry.forEach((child, index) => walk(child, `${path}[${index}]`));
      return;
    }
    const object = asObject(entry);
    if (!object) return;
    for (const [key, child] of Object.entries(object)) {
      const normalized = key.toLowerCase().replace(/[_-]/g, "");
      if (["authoritative", "authoritativepass", "authoritativeverdict", "officialverdict", "finalverdict"].includes(normalized)) {
        errors.push(`forged authoritative verdict field: ${path}.${key}`);
      }
      if (normalized === "verdict" && path === "$") {
        errors.push(`forged authoritative verdict field: ${path}.${key}`);
      }
      if (normalized === "authority" && path !== "$.sourceVerdict" && (child === "official" || child === "authoritative")) {
        errors.push(`forged authoritative verdict field: ${path}.${key}`);
      }
      walk(child, `${path}.${key}`);
    }
  };
  walk(value, "$" );
}

function verifyRepoPath(
  projectPath: string,
  value: string,
  label: string,
  expectedKind: "file" | "directory",
  errors: string[],
) {
  if (!isSafeRepoRelativePath(value)) {
    errors.push(`unsafe repo-relative path: ${label} '${value}'`);
    return undefined;
  }
  const absolutePath = resolve(projectPath, ...value.split("/"));
  if (!isWithin(projectPath, absolutePath)) {
    errors.push(`unsafe repo-relative path: ${label} '${value}' escapes the project`);
    return undefined;
  }
  if (!existsSync(absolutePath)) {
    errors.push(`missing path: ${label} '${value}'`);
    return undefined;
  }
  try {
    assertNoSymlinkComponents(projectPath, absolutePath);
  } catch (error) {
    errors.push(`unsafe repo-relative path: ${label} '${value}' (${errorMessage(error)})`);
    return undefined;
  }
  let realPath: string;
  try {
    realPath = realpathSync(absolutePath);
  } catch (error) {
    errors.push(`missing path: ${label} '${value}' (${errorMessage(error)})`);
    return undefined;
  }
  const realProject = realpathSync(projectPath);
  if (!isWithin(realProject, realPath)) {
    errors.push(`unsafe repo-relative path: ${label} '${value}' resolves outside the project`);
    return undefined;
  }
  const stat = statSync(realPath);
  if (expectedKind === "file" && !stat.isFile()) {
    errors.push(`missing path: ${label} '${value}' is not a file`);
    return undefined;
  }
  if (expectedKind === "directory" && !stat.isDirectory()) {
    errors.push(`missing path: ${label} '${value}' is not a directory`);
    return undefined;
  }
  return realPath;
}

function resolveDurableReceiptPath(projectPath: string, soloDir: string, rawPath: string) {
  const trimmed = rawPath.trim();
  let absolutePath: string;
  if (isAbsolute(trimmed)) {
    absolutePath = resolve(trimmed);
  } else {
    const normalizedInput = trimmed.replace(/\\/g, "/");
    if (!isSafeRepoRelativePath(normalizedInput)) {
      throw new Error(`unsafe durable receipt path: ${rawPath}`);
    }
    absolutePath = normalizedInput === ".solo"
      || normalizedInput.startsWith(".solo/")
      || normalizedInput === ".proofloop"
      || normalizedInput.startsWith(".proofloop/")
      ? resolve(projectPath, ...normalizedInput.split("/"))
      : resolve(soloDir, ...normalizedInput.split("/"));
  }
  const relativePath = lexicalRepoRelative(projectPath, absolutePath);
  return { absolutePath, relativePath };
}

function canonicalExistingRepoPath(projectPath: string, absolutePath: string) {
  const lexicalPath = lexicalRepoRelative(projectPath, absolutePath);
  assertNoSymlinkComponents(projectPath, absolutePath);
  const realProject = realpathSync(projectPath);
  const realPath = realpathSync(absolutePath);
  if (!isWithin(realProject, realPath)) {
    throw new Error(`receipt resolves outside project: ${absolutePath}`);
  }
  return lexicalPath;
}

function assertNoSymlinkComponents(projectPath: string, absolutePath: string) {
  const project = resolve(projectPath);
  const rel = relative(project, resolve(absolutePath));
  if (rel === "") return;
  if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw new Error(`path is not safely below the project: ${absolutePath}`);
  }
  let current = project;
  for (const segment of rel.split(sep)) {
    current = join(current, segment);
    if (lstatSync(current).isSymbolicLink()) throw new Error(`path contains a symbolic link: ${current}`);
  }
}

function lexicalRepoRelative(projectPath: string, absolutePath: string) {
  const rel = relative(resolve(projectPath), resolve(absolutePath)).split(sep).join("/");
  if (!isSafeRepoRelativePath(rel) || rel === ".") {
    throw new Error(`path is not safely repo-relative: ${absolutePath}`);
  }
  return rel;
}

function isSafeRepoRelativePath(value: string) {
  if (!value || value.length > 4_096 || value.includes("\0") || value.includes("\\")) return false;
  if (value.startsWith("/") || /^[A-Za-z]:/.test(value)) return false;
  const segments = value.split("/");
  if (segments.some((segment) => segment === ".." || segment.length === 0)) return false;
  if (segments.some((segment, index) => segment === "." && !(segments.length === 1 && index === 0))) return false;
  return true;
}

function isWithin(root: string, target: string) {
  const rel = relative(resolve(root), resolve(target));
  return rel === "" || (rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
}

function receiptKind(path: string) {
  const leaf = basename(path, extname(path))
    .toLowerCase()
    .replace(/[^a-z0-9._:-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 128);
  return leaf || "milestone-receipt";
}

function receiptCreatedAt(loop: SoloLoopRun, milestone: RalphMilestone, path: string) {
  const state = loop.milestones[milestone];
  const candidate = state.completedAt ?? state.startedAt ?? loop.updatedAt ?? loop.createdAt;
  if (isDateTime(candidate)) return candidate;
  return statSync(path).mtime.toISOString();
}

function discoverCostBudget(costLedgers: unknown[]) {
  let maxUsd: number | undefined;
  let spentUsd: number | undefined;
  for (const ledger of costLedgers) {
    const object = asObject(ledger);
    const maxCandidate = firstFiniteNumber(
      object?.maxUsd,
      asObject(object?.budget)?.maxUsd,
      asObject(object?.summary)?.maxUsd,
    );
    const spentCandidate = firstFiniteNumber(
      object?.spentUsd,
      object?.totalUsd,
      object?.totalCostUsd,
      asObject(object?.budget)?.spentUsd,
      asObject(object?.summary)?.spentUsd,
      asObject(object?.summary)?.totalUsd,
      sumCostEntries(object?.entries),
    );
    if (maxCandidate !== undefined) maxUsd = maxCandidate;
    if (spentCandidate !== undefined) spentUsd = spentCandidate;
  }
  return { maxUsd, spentUsd };
}

function sumCostEntries(value: unknown) {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  let sawCost = false;
  let total = 0;
  for (const entry of value) {
    const object = asObject(entry);
    const cost = firstFiniteNumber(object?.costUsd, object?.usd, object?.amountUsd);
    if (cost !== undefined) {
      sawCost = true;
      total += cost;
    }
  }
  return sawCost ? total : undefined;
}

function firstFiniteNumber(...values: unknown[]) {
  return values.find((value): value is number => typeof value === "number" && Number.isFinite(value));
}

function assertDurableLoop(loop: SoloLoopRun) {
  if (!loop || typeof loop !== "object") throw new Error("durable loop state must be an object");
  requireId(loop.loopId, "durable loop-id");
  requireBoundedString(loop.goal, "durable goal", 10_000);
  requireEnum(loop.currentMilestone, ralphMilestones, "durable current milestone");
  requireEnum(loop.status, goalStatuses, "durable loop status");
  if (!loop.milestones || typeof loop.milestones !== "object") {
    throw new Error("durable loop state is missing milestones");
  }
  for (const milestone of ralphMilestones) {
    if (!loop.milestones[milestone]) throw new Error(`durable loop state is missing milestone ${milestone}`);
  }
}

function readPinnedSchema(): JsonSchema {
  const bytes = readFileSync(proofLoopInteropSchemaPath);
  const rawFileDigest = sha256(bytes);
  const parsed = JSON.parse(bytes.toString("utf8")) as unknown;
  const digest = sha256(Buffer.from(JSON.stringify(parsed), "utf8"));
  if (digest !== PROOFLOOP_SOLO_INTEROP_SCHEMA_DIGEST) {
    throw new Error(
      `canonical vendored schema digest ${digest} does not match ${PROOFLOOP_SOLO_INTEROP_SCHEMA_DIGEST} (raw file SHA-256 ${rawFileDigest}; reference raw SHA-256 ${PROOFLOOP_SOLO_INTEROP_SCHEMA_RAW_FILE_SHA256})`,
    );
  }
  const schema = asObject(parsed);
  if (!schema) throw new Error("vendored schema is not a JSON object");
  return schema;
}

function validateJsonSchema(
  value: unknown,
  schema: JsonSchema,
  rootSchema: JsonSchema,
  path: string,
  errors: string[],
) {
  if (typeof schema.$ref === "string") {
    const target = resolveSchemaRef(rootSchema, schema.$ref);
    if (!target) {
      errors.push(`${path}: unresolved schema reference ${schema.$ref}`);
      return;
    }
    validateJsonSchema(value, target, rootSchema, path, errors);
    return;
  }
  if (Object.prototype.hasOwnProperty.call(schema, "const") && !jsonEqual(value, schema.const)) {
    errors.push(`${path}: must equal ${JSON.stringify(schema.const)}`);
  }
  if (Array.isArray(schema.enum) && !schema.enum.some((entry) => jsonEqual(entry, value))) {
    errors.push(`${path}: must be one of ${schema.enum.map((entry) => JSON.stringify(entry)).join(", ")}`);
  }

  if (schema.type === "object") {
    const object = asObject(value);
    if (!object) {
      errors.push(`${path}: must be an object`);
      return;
    }
    const required = Array.isArray(schema.required) ? schema.required : [];
    for (const key of required) {
      if (typeof key === "string" && !Object.prototype.hasOwnProperty.call(object, key)) {
        errors.push(`${path}.${key}: is required`);
      }
    }
    const properties = asObject(schema.properties) ?? {};
    for (const [key, child] of Object.entries(object)) {
      const propertySchema = asObject(properties[key]);
      if (propertySchema) {
        validateJsonSchema(child, propertySchema, rootSchema, `${path}.${key}`, errors);
      } else if (schema.additionalProperties === false) {
        errors.push(`${path}.${key}: additional property is not allowed`);
      } else {
        const additionalSchema = asObject(schema.additionalProperties);
        if (additionalSchema) validateJsonSchema(child, additionalSchema, rootSchema, `${path}.${key}`, errors);
      }
    }
    return;
  }

  if (schema.type === "array") {
    if (!Array.isArray(value)) {
      errors.push(`${path}: must be an array`);
      return;
    }
    if (typeof schema.maxItems === "number" && value.length > schema.maxItems) {
      errors.push(`${path}: must contain at most ${schema.maxItems} items`);
    }
    if (schema.uniqueItems === true) {
      const keys = value.map((entry) => JSON.stringify(entry));
      if (new Set(keys).size !== keys.length) errors.push(`${path}: items must be unique`);
    }
    const itemSchema = asObject(schema.items);
    if (itemSchema) {
      value.forEach((entry, index) => validateJsonSchema(entry, itemSchema, rootSchema, `${path}[${index}]`, errors));
    }
    return;
  }

  if (schema.type === "string") {
    if (typeof value !== "string") {
      errors.push(`${path}: must be a string`);
      return;
    }
    if (typeof schema.minLength === "number" && value.length < schema.minLength) {
      errors.push(`${path}: must be at least ${schema.minLength} characters`);
    }
    if (typeof schema.maxLength === "number" && value.length > schema.maxLength) {
      errors.push(`${path}: must be at most ${schema.maxLength} characters`);
    }
    if (typeof schema.pattern === "string" && !new RegExp(schema.pattern).test(value)) {
      errors.push(`${path}: does not match required pattern`);
    }
    if (schema.format === "date-time" && !isDateTime(value)) {
      errors.push(`${path}: must be a valid date-time`);
    }
    return;
  }

  if (schema.type === "number" || schema.type === "integer") {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      errors.push(`${path}: must be a finite ${schema.type}`);
      return;
    }
    if (schema.type === "integer" && !Number.isInteger(value)) errors.push(`${path}: must be an integer`);
    if (typeof schema.minimum === "number" && value < schema.minimum) {
      errors.push(`${path}: must be at least ${schema.minimum}`);
    }
    return;
  }

  if (schema.type === "boolean" && typeof value !== "boolean") {
    errors.push(`${path}: must be a boolean`);
  }
}

function resolveSchemaRef(rootSchema: JsonSchema, ref: string) {
  if (!ref.startsWith("#/")) return undefined;
  let current: unknown = rootSchema;
  for (const token of ref.slice(2).split("/")) {
    const object = asObject(current);
    if (!object) return undefined;
    current = object[token.replace(/~1/g, "/").replace(/~0/g, "~")];
  }
  return asObject(current);
}

function writeEnvelope(path: string, envelope: ProofLoopSoloInteropEnvelope) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(envelope, null, 2)}\n`, "utf8");
}

function requireDirectory(path: string, label: string) {
  const absolute = resolve(path);
  if (!existsSync(absolute) || !statSync(absolute).isDirectory()) {
    throw new Error(`${label} directory does not exist: ${absolute}`);
  }
  return realpathSync(absolute);
}

function normalizeProvenanceId(value: unknown, label: string) {
  const normalized = String(value ?? "")
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._:-]+/g, "-")
    .replace(/^[^a-z0-9]+/, "")
    .replace(/-+/g, "-")
    .slice(0, 256);
  return requireId(normalized, `${label} provenance`);
}

function normalizeAgentHost(value: unknown) {
  const normalized = String(value ?? "")
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._:-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-")
    .slice(0, 128);
  return requireBoundedString(normalized, "agent-host provenance", 128);
}

function normalizeEnum(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase().replace(/-/g, "_") : "";
}

function requireId(value: unknown, label: string) {
  if (typeof value !== "string" || !idPattern.test(value)) {
    throw new Error(`${label} must match ${idPattern.source}`);
  }
  return value;
}

function requireSha256(value: unknown, label: string) {
  if (typeof value !== "string" || !sha256Pattern.test(value)) {
    throw new Error(`${label} must be a lowercase SHA-256 digest`);
  }
  return value;
}

function requireGitSha(value: unknown, label: string) {
  const normalized = requireBoundedString(value, label, 64).toLowerCase();
  if (!gitShaPattern.test(normalized)) throw new Error(`${label} must be a 40-64 character lowercase git SHA`);
  return normalized;
}

function requireEnum<const T extends readonly string[]>(value: unknown, allowed: T, label: string): T[number] {
  if (typeof value !== "string" || !allowed.includes(value)) {
    throw new Error(`${label} must be one of: ${allowed.join(", ")}`);
  }
  return value as T[number];
}

function requireBoundedString(value: unknown, label: string, maxLength: number) {
  if (typeof value !== "string" || value.trim().length === 0 || value.trim().length > maxLength) {
    throw new Error(`${label} must contain 1-${maxLength} characters`);
  }
  return value.trim();
}

function nonEmptyBoundedString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

function requireMoney(value: unknown, label: string) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite non-negative number`);
  }
  return value;
}

function requireNonNegativeInteger(value: unknown, label: string) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new Error(`${label} must be a non-negative integer`);
  }
  return value;
}

function requireDateTime(value: unknown, label: string) {
  if (typeof value !== "string" || !isDateTime(value)) throw new Error(`${label} must be a valid date-time`);
  return value;
}

function isDateTime(value: unknown): value is string {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
    && Number.isFinite(Date.parse(value));
}

function asObject(value: unknown): JsonObject | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as JsonObject
    : undefined;
}

function jsonEqual(left: unknown, right: unknown) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function sha256(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
