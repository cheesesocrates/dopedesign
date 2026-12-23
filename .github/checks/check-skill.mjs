// Checks every skill under skills/: SKILL.md has valid frontmatter, and every file that the
// skill's notes (and the README) point to exists.
//
//   npm ci --prefix .github/checks && node .github/checks/check-skill.mjs [repo folder]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv[2] ?? path.join(here, '../..'));
const errors = [];
let refs = 0;

const rel = (file) => path.relative(root, file);
const fail = (file, message) => errors.push(`${rel(file)}: ${message}`);

function checkFrontmatter(file, folder) {
  const block = fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!block) return fail(file, 'has no frontmatter between --- lines at the top');
  let data;
  try {
    data = parse(block[1]);
  } catch (e) {
    return fail(file, `frontmatter is not valid YAML: ${e.message.split('\n')[0]}`);
  }
  const { name, description } = data ?? {};
  if (typeof name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) {
    fail(file, 'name must be lowercase words joined by hyphens, at most 64 characters');
  } else if (name !== folder) {
    fail(file, `name is "${name}" but its folder is "${folder}"`);
  }
  if (typeof description !== 'string' || !description.trim()) fail(file, 'description is missing');
  else if (description.length > 1024) fail(file, `description is ${description.length} characters, the limit is 1024`);
}

// Markdown links, plus the paths the notes write as plain text, such as `references/general.md`.
const LINK = /\]\(<?([^)\s>]+)/g;
const PATH = /(?<![\w./-])(?:(?:\.\.\/)+|(?:references|bank|genres|entries)\/)[\w./*<>-]*\.(?:mjs|md|jsonl|json)\b/g;

function checkRefs(file, bases) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    const links = [...line.matchAll(LINK)].map((m) => m[1]).filter((t) => !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(t));
    const paths = [...line.matchAll(PATH)].map((m) => m[0]);
    for (const target of new Set([...links, ...paths].map((t) => t.split('#')[0]))) {
      if (/[*<>]/.test(target)) continue; // a pattern such as genres/*.md, not one file
      refs++;
      if (!bases.some((base) => fs.existsSync(path.resolve(base, target)))) {
        fail(file, `line ${i + 1} points to ${target}, which does not exist`);
      }
    }
  });
}

function markdownIn(dir) {
  return fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => path.join(dir, f));
}

const skillsDir = path.join(root, 'skills');
const skills = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
if (!skills.includes('dopedesign')) errors.push('skills/dopedesign is missing');

for (const skill of skills) {
  const dir = path.join(skillsDir, skill);
  const main = path.join(dir, 'SKILL.md');
  if (!fs.existsSync(main)) {
    fail(main, 'is missing');
    continue;
  }
  checkFrontmatter(main, skill);
  for (const file of markdownIn(dir)) {
    // SKILL.md paths start at the skill's folder. Other notes also use paths from their own folder.
    const bases = file === main ? [dir] : [path.dirname(file), dir, path.join(dir, 'references')];
    checkRefs(file, bases);
  }
}
checkRefs(path.join(root, 'README.md'), [root, path.join(skillsDir, 'dopedesign')]);

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`ok: ${skills.length} skill(s), ${refs} file references, all found`);
