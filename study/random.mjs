// Random tactics: the opponent of Opus in the study. Each number is even over its whole range.
import { rng } from '../reference/src/sim/match.js';
export const randomTactics = (seed, n) => { const r = rng(seed), u = (a, b) => +(a + r() * (b - a)).toFixed(2); return Array.from({ length: n }, (_, i) => ({ name: 'Random ' + (i + 1), why: '', form: Math.floor(r() * 3), press: u(0, 2), line: u(-10, 10), width: u(.7, 1.3), risk: u(0, 2), shoot: u(.5, 2) })); };
