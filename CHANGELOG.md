# Changelog

## 1.0.0 — 2026-12-07

### Added
- `fatality` main skill: audit / review / fix modes, Fatality Score, report template.
- Focused skills: `fatality-review`, `fatality-security`, `fatality-performance`,
  `fatality-architecture`, `fatality-testing`, `fatality-fix`.
- Rule files: CQ, ARCH, SEC, PERF, TEST.
- Stack packs: React/Next.js, TypeScript, Angular, .NET/C#, Go, Node.js.
- `scripts/sync-skills.mjs`, `scripts/validate.mjs`, CI validation.
- Self-contained knowledge base (`skills/fatality/knowledge/`): code smells, design patterns, frontend patterns, security reference, testing practice. Rules cite `KB:` instead of external links.
- Validator rejects external URLs in tracked files; source registry kept private in gitignored `sources.local.md`.
- Original README artwork in `assets/`: banner, five domain cards, score card (SVG).
- Internal `fatality-maintainer` skill.
