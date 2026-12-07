<p align="center">
  <img src="assets/banner.svg" alt="FATALITY — No mercy for bad code" width="100%">
</p>

<h1 align="center">FATALITY</h1>

<p align="center"><b>NO MERCY FOR BAD CODE.</b></p>

An aggressive, language-agnostic engineering skill pack for AI coding agents. It hunts technical
debt, architectural flaws, security risks, performance bottlenecks and testing gaps — and it doesn't
just find them. Every finding is **proven** (file:line + code + failure scenario), comes with the
**smallest fix**, and can be **finished and re-verified** in fix mode.

> Your code deserves no mercy.

## What it hunts

<p align="center">
  <img src="assets/domain-review.svg" alt="Fatal Code Review: bugs, anti-patterns, leaks, races and maintainability traps" width="32%">
  <img src="assets/domain-architecture.svg" alt="Fatal Architecture: SOLID, layering, cycles, coupling, wrong abstractions" width="32%">
  <img src="assets/domain-security.svg" alt="Fatal Security Audit: OWASP risks, injection, auth, secrets, vulnerable dependencies" width="32%">
</p>
<p align="center">
  <img src="assets/domain-performance.svg" alt="Fatal Performance: N+1, waterfalls, bundle size, blocking I/O, bottlenecks" width="32%">
  <img src="assets/domain-testing.svg" alt="Fatal Testing Audit: coverage gaps, weak and flaky tests, regression risk" width="32%">
</p>

## Install

```bash
# everything
npx skills add ubuligan-skills/fatality

# one skill
npx skills add ubuligan-skills/fatality --skill fatality-security
```

Works with any agent that supports the Agent Skills format
(Claude Code, Cursor, Codex, Copilot, …).

## Skills

| Skill | What it does |
|---|---|
| `fatality` | Full audit of all five domains + Fatality Score. Modes: audit, review, fix. |
| `fatality-review` | Reviews only your diff / PR. Ends with BLOCK / FIX THEN MERGE / SHIP IT. |
| `fatality-security` | OWASP Top 10 static audit: authz, injection, secrets, crypto, deps, supply chain, LLM risks. |
| `fatality-performance` | Provable bottlenecks: N+1, waterfalls, O(n²), leaks, blocking I/O, bundle size. |
| `fatality-architecture` | SOLID, cycles, layering, coupling, wrong abstractions + full code-smell catalog. |
| `fatality-testing` | Would your tests catch a regression? Critical-path gaps, weak and flaky tests. |
| `fatality-fix` | Red test → smallest fix → re-run → re-verify → score delta. |

Stack packs loaded automatically when detected: **React/Next.js, TypeScript, Angular, .NET/C#,
Go, Node.js**. Anything else gets the universal rules.

## Usage

```
/fatality                     full audit → fatality-report.md
/fatality review              review current diff
/fatality fix CRITICAL        fix all critical findings and re-score
/fatality-security src/api    security audit of one folder
```

Or just ask: *"roast this codebase"*, *"is this PR safe to merge?"*, *"why is this endpoint slow?"*.

## The Fatality Score

<p align="center">
  <img src="assets/score-card.svg" alt="Fatality Report, CRITICAL 42/100: Security 53, Architecture 40, Code Quality 35, Performance 60, Testing 25; 3 critical, 7 high, 12 medium, 8 low findings" width="100%">
</p>

*Illustrative. 0.25×53 + 0.20×40 + 0.20×35 + 0.15×60 + 0.20×25 = 42.25 → **42**.*

- Each domain starts at 100. Penalties: CRITICAL −25 · HIGH −10 · MEDIUM −4 · LOW −1.
- Overall = weighted mean: Security 25%, Architecture 20%, Code Quality 20%, Testing 20%, Performance 15%.
- Any open CRITICAL caps the overall at 59.
- **0–39 FATALITY · 40–59 CRITICAL · 60–79 WOUNDED · 80–100 FLAWLESS VICTORY**

Full contract: [skills/fatality/core.md](skills/fatality/core.md).

## Rules

Every finding cites a rule ID. Rules point to Fatality's own knowledge base:

| Prefix | File | Knowledge base |
|---|---|---|
| CQ | [code-quality.md](skills/fatality/rules/code-quality.md) | code-smells, design-patterns |
| ARCH | [architecture.md](skills/fatality/rules/architecture.md) | design-patterns, frontend-patterns |
| SEC | [security.md](skills/fatality/rules/security.md) | security-reference, frontend-patterns |
| PERF | [performance.md](skills/fatality/rules/performance.md) | frontend-patterns |
| TEST | [testing.md](skills/fatality/rules/testing.md) | testing-practice |
| REACT · TS · NG · NET · GO · NODE | [stacks/](skills/fatality/stacks) | — |

All knowledge is self-contained in [skills/fatality/knowledge/](skills/fatality/knowledge) — no external lookups needed.

## Safety

Static analysis only by default. Fatality never attacks live systems unless you explicitly confirm
written authorization and scope. Secrets found in code are redacted in reports.

## Contributing / maintaining

`skills/fatality/` is the single source of truth. Focused skills get their `references/` generated:

```bash
node scripts/sync-skills.mjs   # regenerate references
node scripts/validate.mjs      # spec + conventions check
```

Using Claude Code in this repo? The internal `fatality-maintainer` skill (`.claude/skills/`) handles
refreshing sources, adding rules/stacks/skills, validation and releases — just ask
*"add a rule for …"* or *"refresh rules from sources"*.

## License

MIT
