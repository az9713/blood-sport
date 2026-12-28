// Makes the reference: the original four rule files with ONLY these changes, so that a step-by-step comparison is possible.
//  1. sin, cos, atan2, exp, ** come from Blood's own math library (compiled to WebAssembly); hypot is sqrt of the sum of squares.
//  2. every sort is one fixed algorithm (binary insertion): two sorts call the random generator inside the comparator.
//  3. the random generator counts its calls.
import fs from 'node:fs';
const [src, out, wasm] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const say = [];
const sub = (s, re, to, min, what) => { const n = (s.match(re) || []).length; if (n < min) throw Error(`patch "${what}" found ${n}, wanted at least ${min}`); say.push(`${what} ${n}`); return s.replace(re, to); };
for (const f of ['match', 'ai', 'ball', 'data']) {
  let s = fs.readFileSync(`${src}/${f}.js`, 'utf8');
  if (f !== 'data') { s = sub(s, /Math\.(sin|cos|atan2|exp|hypot)\b/g, 'FM.$1', 1, f + ' math'); s = `import { FM } from './m.js';\n` + s; } else s = `import './m.js';\n` + s;
  if (f !== 'ball') s = sub(s, /\.sort\(/g, '.isort(', 1, f + ' sort');
  if (f === 'ai') { s = sub(s, /\(a \*\* 1\.9\)/g, 'FM.pow(a, 1.9)', 1, 'pow'); s = sub(s, /m\.rnd\(\) \*\* 1\.5/g, 'FM.pow(m.rnd(), 1.5)', 1, 'pow'); if (s.includes('**')) throw Error('a ** is left'); }
  if (f === 'match') s = sub(s, /export const rng = s => \(\) => \{([^\n]*)\};\n/, 'export const rng = s => { const f = () => { f.n++; $1}; f.n = 0; return f; };\n', 1, 'rng');
  fs.writeFileSync(`${out}/${f}.js`, s);
}
fs.writeFileSync(`${out}/m.js`, `import fs from 'node:fs';
const e = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(new URL(${JSON.stringify(wasm)}, import.meta.url))), {}).exports; e.__wasm_call_ctors?.();
export const FM = { sin: e.f_sin, cos: e.f_cos, atan2: e.f_atan2, exp: e.f_exp, pow: e.f_pow, hypot: (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c) };
Object.defineProperty(Array.prototype, 'isort', { value(cmp) { for (let i = 1; i < this.length; i++) { const x = this[i]; let lo = 0, hi = i; while (lo < hi) { const k = (lo + hi) >> 1; if (cmp(x, this[k]) < 0) hi = k; else lo = k + 1; } for (let j = i; j > lo; j--) this[j] = this[j - 1]; this[lo] = x; } return this; } });
`);
fs.writeFileSync(`${out}/package.json`, '{"type":"module"}'); console.log('patched:', say.join(', '));
