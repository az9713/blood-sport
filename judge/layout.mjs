// The one description of the flat numbers that cross the border. The Blood side writes them, the page and the judge read them.
export const STATE = ['dead', 'play', 'goal', 'pwait', 'half', 'full'], RS = ['kickoff', 'goalkick', 'penalty', 'corner', 'freekick', 'throwin'];
export const ACTS = ['pass', 'shot', 'cross', 'header', 'volley', 'bicycle', 'slide', 'tackle', 'throwin', 'tumble', 'stumble', 'catch', 'dive_high', 'dive_low', 'card', 'cheer', 'backflip', 'throw'];
export const KIND = ['pass', 'through', 'lob', 'cross', 'long', 'shot', 'clear', 'throwin', 'gkthrow'];
export const ROLE = ['GK', 'LB', 'CB', 'RB', 'DM', 'CM', 'LM', 'RM', 'LW', 'RW', 'ST'];
export const STAT = ['shots', 'on', 'pass', 'done', 'corners', 'fouls', 'offs', 'yellow', 'red', 'saves', 'poss', 'xg', 'throws', 'tackles'];
export const G = 'tick t clock added half state score0 score1 dir0 owner hold last target ctrl noTouch noTouchUntil rnd gt scorer kick1 backpass lock lead leadx leadz passing shot shotT shotP shotAt shotXg shotZ shotX adv advUntil subs0 subs1 pens n0 n1 s0 s1 turn rs rsType rsT rsx rsz rsAt taker rsMin rsReady line0 line1 stick refx refz refvx refvz refh refAct refActT refCard bx by bz bvx bvy bvz bwx bwy bwz'.split(' ').concat([0, 1].flatMap(t => STAT.map(s => s + t)));
export const P = 'x z vx vz h sta yellow out act actT mirror kind tx tz sp think run own err face job off sq input'.split(' ');
export const GN = G.length, PN = P.length, LEN = GN + 22 * PN;
export const EV = ['pass', 'kick', 'shot', 'head', 'bounce', 'block', 'tackle', 'post', 'net', 'save', 'miss', 'goal', 'whistle', 'offside', 'foul', 'card', 'restart', 'added', 'half', 'shootout', 'pen', 'sub', 'full', 'advantage', 'trap', 'switch', 'ready'];
export const WHY = ['start', 'foul', 'penalty', 'offside', 'half', 'full'], CARD = ['yellow', 'second', 'red'], JOB = [null, 'ball', 'cover', 'press', 'rush'];
export const EN = 7; // one event: type, p, q, a, b, c, d
export const SQ = ['name', 'num', 'role', 'pace', 'pass', 'shot', 'tackle', 'touch', 'head', 'gk', 'face', 'skin', 'hair', 'hairTone', 'h', 'boots', 'left'];
export const PRESS = { pass: 1, shoot: 2, slide: 4, tackle: 8, lob: 16, switch: 32 };
export const NIL = -99; // "no value" for face and stick; other optional values use -1
