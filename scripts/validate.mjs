#!/usr/bin/env node
// Validates every skill against the Agent Skills spec plus Fatality's own conventions:
// name/description rules, SKILL.md size, local links, unique rule ids, references in sync,
// and NO external URLs anywhere in tracked content (sources stay in the gitignored
// sources.local.md; knowledge lives in skills/fatality/knowledge/). Zero dependencies.
//
//   node scripts/validate.mjs

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function parseFrontmatter(text, file) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return err(`${file}: missing YAML frontmatter`), null;
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return fm;
}

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function skillDirs(base) {
  if (!existsSync(base)) return [];
  return readdirSync(base)
    .map((d) => join(base, d))
    .filter((p) => statSync(p).isDirectory());
}

const dirs = [...skillDirs(join(root, 'skills')), ...skillDirs(join(root, '.claude', 'skills'))];
if (!dirs.length) err('no skills found');

for (const dir of dirs) {
  const rel = relative(root, dir).replace(/\\/g, '/');
  const skillFile = join(dir, 'SKILL.md');
  if (!existsSync(skillFile)) {
    err(`${rel}: SKILL.md missing`);
    continue;
  }
  const text = readFileSync(skillFile, 'utf8');
  const fm = parseFrontmatter(text, `${rel}/SKILL.md`);
  if (fm) {
    const folder = dir.split(/[\\/]/).pop();
    if (!fm.name) err(`${rel}: name missing`);
    else {
      if (fm.name.length > 64) err(`${rel}: name > 64 chars`);
      if (!NAME_RE.test(fm.name)) err(`${rel}: name "${fm.name}" must be lowercase a-z0-9 and single hyphens`);
      if (fm.name !== folder) err(`${rel}: name "${fm.name}" must match folder "${folder}"`);
    }
    if (!fm.description) err(`${rel}: description missing`);
    else {
      if (fm.description.length > 1024) err(`${rel}: description ${fm.description.length} > 1024 chars`);
      if (!/use when/i.test(fm.description)) warn(`${rel}: description should say "Use when ..."`);
    }
  }
  const lines = text.split(/\r?\n/).length;
  if (lines > 500) err(`${rel}/SKILL.md: ${lines} lines > 500`);

  // relative markdown links must resolve
  for (const file of walk(dir).filter((f) => f.endsWith('.md'))) {
    const body = readFileSync(file, 'utf8');
    for (const [, target] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const path = join(dirname(file), target.split('#')[0]);
      if (!existsSync(path)) err(`${relative(root, file).replace(/\\/g, '/')}: broken link -> ${target}`);
    }
  }
}

// rule IDs must be unique in the source of truth
const src = join(root, 'skills', 'fatality');
const ids = new Map();
for (const file of walk(src).filter((f) => /[\\/](rules|stacks|workflows)[\\/]/.test(f))) {
  const body = readFileSync(file, 'utf8');
  for (const [, id] of body.matchAll(/\*\*([A-Z]+-\d{3})\s*·/g)) {
    const where = relative(root, file).replace(/\\/g, '/');
    if (ids.has(id)) err(`duplicate rule id ${id}: ${ids.get(id)} and ${where}`);
    else ids.set(id, where);
  }
}

// no external URLs in published/tracked content
const URL_RE = /https?:\/\/[^\s)>"'`]+/g;
const scanRoots = ['skills', '.claude/skills', 'scripts', '.github', 'README.md', 'CHANGELOG.md']
  .map((p) => join(root, p))
  .filter(existsSync);
for (const p of scanRoots) {
  const files = statSync(p).isDirectory() ? walk(p) : [p];
  for (const file of files.filter((f) => /\.(md|mjs|js|json|ya?ml)$/.test(f))) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      for (const [url] of line.matchAll(URL_RE)) {
        err(`${relative(root, file).replace(/\\/g, '/')}:${i + 1}: external URL not allowed -> ${url}`);
      }
    });
  }
}

// generated references in sync
try {
  execFileSync(process.execPath, [join(root, 'scripts', 'sync-skills.mjs'), '--check'], { stdio: 'pipe' });
} catch (e) {
  err(`references out of sync:\n${e.stderr?.toString().trim()}`);
}

for (const w of warnings) console.warn(`⚠ ${w}`);
for (const e of errors) console.error(`✖ ${e}`);
console.log(`\n${dirs.length} skills, ${ids.size} rule ids, ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
