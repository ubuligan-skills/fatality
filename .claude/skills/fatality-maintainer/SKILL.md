---
name: fatality-maintainer
description: Maintains the Fatality skills repository itself — refreshes the internal knowledge base and rules from the private source list, adds a new rule, stack pack, knowledge topic, source or focused skill, keeps generated references in sync, validates (spec, unique IDs, no external URLs), bumps versions and the changelog, and prepares the release. Use when working inside the fatality repo and the user asks to update, extend, refresh, validate or release the skills, add a source, or runs /fatality-maintainer.
metadata:
  internal: "true"
---

# Fatality maintainer

Repo-internal skill (lives in `.claude/skills/`, not published as an installable skill).

## Repo map

```
skills/fatality/            SOURCE OF TRUTH
  core.md                   severity, evidence law, score, safety, KB index
  rules/ stacks/            checks (rule IDs), each ending with "KB: <name>"
  knowledge/                OUR OWN knowledge base — paraphrased, no links
  workflows/ templates/
skills/fatality-*/          focused skills; SKILL.md hand-written, references/ GENERATED
scripts/sync-skills.mjs     copies core, rules, stacks, knowledge (kb-*), workflows, template
scripts/validate.mjs        spec + IDs + links + sync + NO external URLs
sources.local.md            PRIVATE source list (gitignored). May be absent on a fresh clone.
CHANGELOG.md, README.md
```

## Non-negotiables

1. **No external URLs in any tracked file.** Sources live only in `sources.local.md`.
   Knowledge goes into `skills/fatality/knowledge/*.md`; rules cite `KB: <name> (Section)`.
2. **Paraphrase, never copy.** Write knowledge in our own words and structure: short tables,
   checklists, misuse signals. No verbatim paragraphs, code samples or prose from a source.
   Names of well-known concepts (smell names, pattern names, risk categories) are fine.
3. **Never edit `skills/fatality-*/references/*`.** Edit the source of truth, then sync.
4. **Rule IDs are permanent.** Never reuse or renumber; removed rules leave a gap.

## Tasks

Each task ends with **Finish**.

### A. Refresh from sources
1. Read `sources.local.md`. Missing → ask the user for the source URLs (offer to recreate the file;
   it stays gitignored).
2. Fetch each source (or the ones named). Compare with the KB file and rules it maps to.
3. Propose a change table: `file | rule id / KB section | change | why`. Ask before applying if
   > 10 changes or any severity change.
4. Apply: knowledge facts → `knowledge/*.md`; detectable checks → rules/stacks with `KB:` ref.
5. Update "Last verified" in `sources.local.md`; fetch failure → `unreachable (date)`, keep content.

### B. Add a rule
1. Universal → `skills/fatality/rules/<domain>.md`; stack-specific → `skills/fatality/stacks/<stack>.md`
   (section heading tagged `→ CQ/ARCH/SEC/PERF/TEST`).
2. Next free ID: `grep -rhoE "\*\*PREFIX-[0-9]{3}" skills/fatality | sort | tail -1`.
3. Format: `**PREFIX-NNN · Name · SEVERITY** — detection signal. Scenario. Fix (named technique). KB: <name> (Section)`
4. Must be detectable from code with a concrete failure scenario. Taste-only rules are rejected.

### C. Add a stack pack
1. Copy the shape of `skills/fatality/stacks/go.md`: version-check line, tagged sections, new prefix.
2. Add the detection row to the stack table in `skills/fatality/SKILL.md` and in every focused
   SKILL.md that lists stacks (`grep -l "stack-go.md" skills/*/SKILL.md`).
3. Sync picks up new packs automatically. Record its sources in `sources.local.md`; README row.

### D. Add a source or knowledge topic
1. Add the URL row to `sources.local.md` (contributes, KB target, today's date).
2. Existing topic → extend that `knowledge/*.md`. New topic → new `knowledge/<topic>.md`
   (kebab-case) and add it to the KB tables in `core.md` and `skills/fatality/SKILL.md`.
   Sync copies it to every focused skill as `kb-<topic>.md`.
3. Then task A for that source only.

### E. Add a focused skill
1. `skills/fatality-<name>/SKILL.md`: name = folder; lowercase + single hyphens; description
   ≤ 1024 chars with "Use when ..."; links only to `references/...`.
2. Add it to `MAP` in `scripts/sync-skills.mjs`.
3. README skill table + "Focused skills" line in `skills/fatality/SKILL.md`.

### F. Release
1. Bump: rule/severity/score change = MINOR; wording/KB edits = PATCH; report format or skill rename = MAJOR.
2. Same `metadata.version` in every `skills/*/SKILL.md`; `CHANGELOG.md` entry (Added/Changed/Removed with IDs).
3. Finish, then suggest a commit message and tag `vX.Y.Z`. Do not commit, tag or push unless asked.

## Finish (always)

```bash
node scripts/sync-skills.mjs
node scripts/validate.mjs
git status --short   # sources.local.md must NOT appear
```

Report what changed, the validator's summary line verbatim, and anything left undone.
