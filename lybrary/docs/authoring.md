# Build a Lybrary package

Read lybrary.md for normal use. No software is required to use the Markdown. The optional local validator requires Node 22 or newer. From the lybrary directory run `node tools/validate.mjs`. A nonzero exit means the first structural problem needs attention.

## Try an existing package

Ask “Read lybrary/lybrary.md. Our approved brief requires offline operation. A newer draft proposes cloud sync. Review this decision.” Expect the draft to stay provisional. Ask “Classify the evidence for a handoff tested only with a fixture.” Expect simulated, with cross-client behavior unknown. Neither task should write memory.

## Install a plain skill

Create packages/release-notes/SKILL.md with this content.

```markdown
---
name: release-notes
description: Draft release notes from supplied changes.
---

Group observed changes by user impact. List unverified claims separately.
```

Validate. The new package should be inactive. Read it before enabling it. Append this row to the existing index table and validate again.

```text
| release-notes | skill | active | Draft release notes | [Notes](packages/release-notes/SKILL.md) |
```

Remove the row to deactivate it. The index is a convention for cooperating agents. It does not enforce permissions. Use one unique active ID per row. Use forward slashes and exact case. Status may be active, draft, review, deprecated, superseded or archived. Only active targets are checked. Keep the handoff and current rows for Core memory.

## Package format v1

Use packages/decision-review as a skill sample and packages/evidence-labels as a reference sample. Copy the folder before editing. Each folder has a unique lowercase slug, up to 64 letters, digits and internal single hyphens. A package without a manifest is a local skill. To distribute a package, add your own LICENSE and lybrary.json.

```json
{
  "schemaVersion": 1,
  "id": "yourname/release-notes",
  "version": "1.0.0",
  "type": "skill",
  "description": "Draft release notes from supplied changes.",
  "license": "MIT",
  "entry": "SKILL.md",
  "files": ["SKILL.md", "LICENSE"]
}
```

The ID ends in the folder slug. Use three numeric version components. Type is skill or knowledge. A knowledge entry can be any listed Markdown file. The files array lists every payload path exactly once, including LICENSE and excluding the manifest itself. Use the actual license for your work. Package only this folder including its manifest. The handoff workflow requires the host project's current memory row.

## Limits

This release accepts a Markdown-only subset of agent skills. Use simple single-line name and description fields. The validator checks their shape, not full YAML syntax. Package filenames use ASCII letters, digits, dots, hyphens and underscores, starting with a letter, digit or underscore. Avoid hidden files, symlinks, executable assets and external dependencies. Extra Markdown references need their own approved access if loaded separately. Validation checks structure only. Review content, provenance, rights and privacy before activation or distribution. Never distribute personal memory. Use the optional local manager described in management.md for staged installs and updates.

See [Publishing](publishing.md) to create a draft, preview its contents and export a local ZIP.

## Discovery fields

In lybrary.json, keywords, use_when, avoid_when and compatible_with are optional arrays of up to 32 nonempty single-line strings of at most 200 characters each. Compatibility is descriptive. Older manifests still work. Use matching publisher and client versions for strict archive verification.

    "keywords": ["keyboard", "focus"],
    "use_when": ["Review dialog navigation"],
    "avoid_when": ["Brand colors"],
    "compatible_with": ["web"]
