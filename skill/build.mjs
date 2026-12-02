// usage: node build.mjs lesson.json out.html  — validates the lesson and injects it into player.html
import { readFileSync, writeFileSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('usage: node build.mjs lesson.json out.html'); process.exit(2); }
const L = JSON.parse(readFileSync(src, 'utf8'));
const errs = [];
if (!L.title) errs.push('missing title');
if (!Array.isArray(L.scenes) || !L.scenes.length) errs.push('no scenes');
const ids = new Set((L.agents || []).map(a => a.id));
(L.scenes || []).forEach((s, i) => {
  const at = `scene ${i + 1} (${s.title})`;
  if (!['slide', 'quiz', 'interactive'].includes(s.type)) errs.push(`${at}: bad type ${s.type}`);
  const els = new Set((s.elements || []).map(e => e.id));
  for (const e of s.elements || []) if (!['bullets', 'formula', 'table', 'svg', 'callout', 'text'].includes(e.kind)) errs.push(`${at}: unknown element kind ${e.kind}`);
  const di = (s.script || []).findIndex(a => a.discuss);
  if (di >= 0 && di !== s.script.length - 1) errs.push(`${at}: discuss must be the last script step`);
  for (const a of s.script || []) {
    for (const k of ['spot', 'laser']) if (a[k] && !els.has(a[k])) errs.push(`${at}: ${k} -> unknown element ${a[k]}`);
    if (a.by && ids.size && !ids.has(a.by)) errs.push(`${at}: unknown speaker ${a.by}`);
    if (a.say && /\\[a-z]+|\$|\^|_\{/.test(a.say)) errs.push(`${at}: LaTeX/symbols in speech: "${a.say.slice(0, 60)}"`);
  }
  if (s.type === 'quiz') (s.questions || []).forEach((q, j) => {
    if (q.kind !== 'short' && [].concat(q.answer).some(n => !(n >= 0 && n < (q.options || []).length))) errs.push(`${at} Q${j + 1}: answer index out of range`);
  });
  if (s.type === 'interactive' && !/<script/i.test(s.html || '')) errs.push(`${at}: interactive html has no script`);
});
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
const player = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'player.html'), 'utf8');
const json = JSON.stringify(L).replace(/</g, '\\u003c');
writeFileSync(out, player.replace('/*LESSON*/', () => json).replace('<title>Classroom</title>', () => `<title>${L.title.replace(/[<&]/g, '')}</title>`));
// math styles + fonts are served as the artifact's own files (other hosts' CSS is blocked)
cpSync(join(dirname(fileURLToPath(import.meta.url)), 'katex'), join(dirname(out), 'katex'), { recursive: true });
console.log(`ok: ${L.scenes.length} scenes -> ${out} (+ katex/ folder: publish it too)`);
