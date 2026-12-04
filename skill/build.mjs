// usage: node build.mjs lesson.json out.html  — validates the lesson and injects it into player.html
import { readFileSync, writeFileSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('usage: node build.mjs lesson.json out.html'); process.exit(2); }
const L = JSON.parse(readFileSync(src, 'utf8'));
const errs = [];
if (!L.title) errs.push('missing title');
if (!Array.isArray(L.scenes) || !L.scenes.length) errs.push('no scenes');
const ids = new Set((L.agents || []).map(a => a.id));
const guessIds = new Set(); // guesses seen so far, in lesson order
const speech = /\\[a-z]+|\$|\^|_\{/;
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
    if (a.say && speech.test(a.say)) errs.push(`${at}: LaTeX/symbols in speech: "${a.say.slice(0, 60)}"`);
    if ([a.ask, a.explain, a.discuss].filter(Boolean).length > 1) errs.push(`${at}: one of ask / explain / discuss per step`);
    if (a.ask) {
      const k = a.ask, n = (k.options || []).length, where = `${at} ask "${String(k.q).slice(0, 40)}"`;
      if (!k.q || n < 2) errs.push(`${where}: needs q and at least 2 options`);
      if (!(Number.isInteger(k.answer) && k.answer >= 0 && k.answer < n)) errs.push(`${where}: answer must be an option index`);
      if (k.guess) { if (!k.id) errs.push(`${where}: a guess needs an id for its recall step`); else guessIds.add(k.id); }
      else if (!k.explain) errs.push(`${where}: a check needs an explain line`);
      if (k.say && speech.test(k.say)) errs.push(`${where}: LaTeX/symbols in say`);
    }
    if (a.recall && !guessIds.has(a.recall)) errs.push(`${at}: recall "${a.recall}" has no earlier guess with that id`);
    if (a.explain && (!a.explain.prompt || !a.explain.model)) errs.push(`${at}: explain needs prompt and model`);
  }
  if (s.type === 'quiz') (s.questions || []).forEach((q, j) => {
    if (q.kind !== 'short' && [].concat(q.answer).some(n => !(n >= 0 && n < (q.options || []).length))) errs.push(`${at} Q${j + 1}: answer index out of range`);
  });
  if (s.type === 'interactive' && !/<script/i.test(s.html || '')) errs.push(`${at}: interactive html has no script`);
  // a script that doesn't parse leaves a page that looks fine but does nothing
  for (const [, attrs, body] of (s.html || '').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc=|type=["']?(module|application\/json)/i.test(attrs)) continue;
    try { new vm.Script(body); } catch (e) { errs.push(`${at}: script error in activity: ${e.message}`); }
  }
});
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
const player = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'player.html'), 'utf8');
const json = JSON.stringify(L).replace(/</g, '\\u003c');
writeFileSync(out, player.replace('/*LESSON*/', () => json).replace('<title>Classroom</title>', () => `<title>${L.title.replace(/[<&]/g, '')}</title>`));
// math styles + fonts are served as the artifact's own files (other hosts' CSS is blocked)
cpSync(join(dirname(fileURLToPath(import.meta.url)), 'katex'), join(dirname(out), 'katex'), { recursive: true });
console.log(`ok: ${L.scenes.length} scenes -> ${out} (+ katex/ folder: publish it too)`);
