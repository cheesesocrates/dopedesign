// Writes plugin/, the copy of the skill for Anthropic's plugin directory.
// The directory takes no scripts, so this copy picks from the bank by hand instead of running combine.mjs.
// Edit skills/dopedesign, then run: node tools/build-plugin.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'plugin');
const SKILL = path.join(OUT, 'skills', 'dopedesign');
const from = (...p) => path.join(ROOT, ...p);

// Sentences about the script, and what they say without it. A missing one stops the build.
const SWAPS = {
  'SKILL.md': [
    ['so the combiner and the direction speak', 'so the bank and the direction speak'],
    ['run `node bank/combine.mjs pick --genre <genre> --root <project folder>` (from this skill\'s folder) and choose one of the three combinations it prints, or write your own and test it with `combine.mjs check`.', 'follow "How to pick the Choices line" in `bank/README.md`, which gives three combinations, and choose one.'],
    ['(the script reads `bank/history.jsonl` and every `DIRECTION.md`)', '(their `Choices:` lines are in each `DIRECTION.md`)'],
    ['(the combiner suggests them under "try"; `bank/README.md` lists every slot)', '(`bank/README.md` lists every slot)'],
    ['Log the build in the bank so the next site moves away from it: `node bank/combine.mjs record --site "<name>" --genre <genre> --choices "<the line>" --signature <shape>`, adding `--verdict kept` or `--verdict rejected` once the user has said.', 'Log the build so the next site moves away from it: make sure the final `Choices:` line is in the project\'s `DIRECTION.md`, and add `Verdict: kept` or `Verdict: rejected` under it once the user has said.'],
    ['`combine.mjs` picks a fresh combination per site and logs what was built.', '`bank/README.md` says how to pick a fresh combination per site.'],
    [' (`combine.mjs --apple`)', ''],
  ],
  'references/apple-style.md': [
    ['Then pass `--apple` to `bank/combine.mjs`, which puts this file\'s layout (`object-to-interface`) and palette (`apple-grey`) first and lets the floating pill come up.', 'Then this file\'s layout (`object-to-interface`) and palette (`apple-grey`) come first, and the floating pill is allowed.'],
    ['the combiner offers another nav if the last site had the pill', 'pick another nav if the last site had the pill'],
  ],
  'references/general.md': [['the last builds in `bank/history.jsonl`', 'the last builds (the `Choices:` line in each `DIRECTION.md`)']],
  'references/genres/saas.md': [
    [', and pass `--apple` to the combiner', ''],
    ['the combiner never offers loud entries for it', 'never pick loud entries for it'],
    ['unless the brief asks for loud and you pass `--wild`', 'unless the brief asks for loud'],
    ['`node ../../bank/combine.mjs pick --genre saas` also gives', 'the picking steps in `../../bank/README.md` also give'],
    [' (`combine.mjs check`)', ''],
    ['only with `--apple`', 'only when the brief asks for an Apple look'],
  ],
  'references/page-choices.md': [
    ['`node ../bank/combine.mjs pick --genre <genre>` combines them into a line that obeys the rule below against every site built so far. This file is the prose; when the two disagree, fix both in the same change (`combine.mjs validate` catches a genre Choices line that names an option the bank lacks).', '`../bank/README.md` says how to combine them into a line that obeys the rule below against every site built so far. This file is the prose.'],
    ['(`../bank/history.jsonl`, any `DIRECTION.md` in the project, and earlier sites in this conversation); `combine.mjs` does this for you.', '(any `DIRECTION.md` in the project, and earlier sites in this conversation).'],
    ['the combiner avoids a third site', 'avoid a third site'],
    ['when the brief asks for an Apple look (`--apple`)', 'when the brief asks for an Apple look'],
  ],
  'bank/entries/banned.json': [['The combiner never picks these', 'Never pick these']],
  'bank/slots.json': [
    ['The combiner picks exactly one entry', 'Pick exactly one entry'],
    ['The combiner proposes these;', 'Proposals;'],
    ['The combiner suggests one entry', 'Pick one entry'],
    ['only with --apple', 'only when the brief asks for an Apple look'],
    ['unless --wild', 'unless the brief asks for loud'],
  ],
  'bank/entries/nav.json': [[' (--apple)', '']],
  'bank/entries/palette.json': [[' (--apple)', '']],
  'bank/entries/layout.json': [[' (--apple)', '']],
};
for (const g of ['ai-product', 'fintech', 'mobile-app', 'product-launch']) {
  SWAPS[`references/genres/${g}.md`] = [
    ['`combine.mjs pick` also gives', 'the picking steps in `../../bank/README.md` also give'],
    ['the Apple look only comes with `--apple`', 'the Apple look only comes when the brief asks for it'],
  ];
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(from('skills', 'dopedesign'), SKILL, { recursive: true, filter: (f) => !/\.(mjs|jsonl)$/.test(f) });
fs.mkdirSync(path.join(OUT, '.claude-plugin'));
fs.mkdirSync(path.join(OUT, 'media'));
for (const f of ['.claude-plugin/plugin.json', '.claude-plugin/icon.png', 'media/preview.jpg', 'LICENSE']) fs.copyFileSync(from(f), path.join(OUT, f));
fs.copyFileSync(from('tools', 'plugin-readme.md'), path.join(OUT, 'README.md'));
fs.copyFileSync(from('tools', 'bank-by-hand.md'), path.join(SKILL, 'bank', 'README.md'));

const problems = [];
for (const [file, swaps] of Object.entries(SWAPS)) {
  const p = path.join(SKILL, file);
  let text = fs.readFileSync(p, 'utf8');
  for (const [a, b] of swaps) {
    if (!text.includes(a)) problems.push(`${file}: the sentence to swap has changed: "${a.slice(0, 70)}"`);
    text = text.replace(a, () => b);
  }
  fs.writeFileSync(p, text);
}

// The directory's own rules, as far as they can be checked here.
let bytes = 0;
for (const rel of fs.readdirSync(OUT, { recursive: true })) {
  const p = path.join(OUT, rel);
  if (fs.statSync(p).isDirectory()) continue;
  if (/\.(png|jpe?g|gif|webp)$/.test(rel)) continue;
  bytes += fs.statSync(p).size;
  if (!/\.(md|json)$/.test(rel) && path.basename(rel) !== 'LICENSE') problems.push(`${rel}: file type not allowed`);
  const text = fs.readFileSync(p, 'utf8');
  if (text.startsWith('#!') || text.includes('\0')) problems.push(`${rel}: reads as a program`);
  if (rel.endsWith('.json')) JSON.parse(text);
  const prose = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  if (/combine\.mjs|history\.jsonl|combiner|--(apple|wild|genre)\b|\bnpx\b/.test(text.replace('blur(npx)', ''))) problems.push(`${rel}: still talks about the script`);
  if (rel.endsWith('.md') && (/(^|\s)@\w/.test(prose) || /^\s*(import|const|let|var|function|export) .*[;{]\s*$/m.test(prose))) problems.push(`${rel}: code outside a code block`);
}
if (bytes > 500 * 1024) problems.push(`text files are ${bytes} bytes together, over 500 KiB`);
problems.forEach((p) => console.log('- ' + p));
console.log(problems.length ? `${problems.length} problem(s)` : `plugin/ written, ${Math.round(bytes / 1024)} KiB of text`);
process.exit(problems.length ? 1 : 0);
