#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const skillsRoot = join(root, "evomap", "skills");
const requiredSections = [
  "## Trigger Signals",
  "## Preconditions",
  "## Strategy",
  "## Constraints",
  "## Validation",
];

const failures = [];

if (!existsSync(skillsRoot)) {
  failures.push(`missing ${skillsRoot}`);
} else {
  for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = join(skillsRoot, entry.name, "SKILL.md");
    if (!existsSync(file)) {
      failures.push(`${entry.name}: missing SKILL.md`);
      continue;
    }
    const content = readFileSync(file, "utf8");
    if (!/^---\n[\s\S]+?\n---\n/.test(content)) failures.push(`${entry.name}: missing YAML frontmatter`);
    if (!/\nname:\s*.+\n/.test(content)) failures.push(`${entry.name}: missing name`);
    if (!/\ndescription:\s*.{10,}/.test(content)) failures.push(`${entry.name}: missing useful description`);
    for (const section of requiredSections) {
      if (!content.includes(section)) failures.push(`${entry.name}: missing ${section}`);
    }
    if (/certif/i.test(content) && !/not certification/i.test(content)) {
      failures.push(`${entry.name}: uses certification language without the required correction`);
    }
    if (!/held-out|no answer-keys|in-app transfer|honest provenance/i.test(content)) {
      failures.push(`${entry.name}: missing anti-gaming doctrine terms`);
    }
    if (!/```bash[\s\S]+?```/.test(content)) failures.push(`${entry.name}: missing bash validation block`);
  }
}

if (failures.length) {
  console.error("EvoMap skill validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("EvoMap skill validation passed");
