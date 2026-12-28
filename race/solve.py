"""Changes a copy of the rules: solve.py TASK LANGUAGE FOLDER [NUMBER].   The correct solution of each task, or the same with the planted mistake NUMBER (from 0).   solve.py mistakes: lists the planted mistakes."""
import os, sys
S = {
("lead", "js"): [
  ("ai.js", "export function shape(m, p) {", "const holds = (m, t) => m.clock >= 75 * 60 && m.score[t] > m.score[1 - t];\nexport function shape(m, p) {"),
  ("ai.js", "x = clamp(x, -L + (att ? 8 : 5), L - 5);", "if (!att && holds(m, p.t)) x -= 6; x = clamp(x, -L + (att ? 8 : 5), L - 5);"),
  ("ai.js", "!p.job && !/ST|W/.test(p.a.role)", "!p.job && (holds(m, t) || !/ST|W/.test(p.a.role))"),
  ("ai.js", "dist(p, o) < 38 && m.rnd()", "dist(p, o) < 38 && !holds(m, p.t) && m.rnd()")],
("lead", "blood"): [
  ("ai.blood", "pub fn Match.shape(m: Match, p: u64) -> Post {", "priv fn Match.holds(m: Match, t: u64) -> bool { m.clock >= 75.0 * 60.0 && m.score[t] > m.score[1 - t] }\n\npub fn Match.shape(m: Match, p: u64) -> Post {"),
  ("ai.blood", "    x = clamp(x, -L + if att { 8.0 } else { 5.0 }, L - 5.0)", "    if !att && m.holds(t) { x -= 6.0 }\n    x = clamp(x, -L + if att { 8.0 } else { 5.0 }, L - 5.0)"),
  ("ai.blood", "|| m.role(p).is_forward() { continue }", "|| m.role(p).is_forward() && !m.holds(t) { continue }"),
  ("ai.blood", "m.dist(p, o) < 38.0 && m.rnd()", "m.dist(p, o) < 38.0 && !m.holds(t) && m.rnd()")],
("press", "js"): [
  ("match.js", "const prev = this.last; if (this.off.has(p)) return this.offside(p);", "const prev = this.last; if (this.off.has(p)) return this.offside(p); if (this.had === 1 - p.t) this.lost[1 - p.t] = this.t; this.lost[p.t] = -99; this.had = p.t;"),
  ("match.js", "this.state = 'dead'; this.release(); this.target = null;", "this.state = 'dead'; this.had = -1; this.lost = [-99, -99]; this.release(); this.target = null;"),
  ("ai.js", "if (s[0]) s[0][1].job = 'press'; if (s[1]) s[1][1].job = 'cover';", "const go = m.t - m.lost[t] < 5 ? 3 : 1; s.slice(0, go).forEach(q => q[1].job = 'press'); if (s[go]) s[go][1].job = 'cover';")],
("bench", "js"): [
  ("match.js", "if (this.state === 'play') this.clock += DT * this.rate;", "if (this.state === 'play') { this.clock += DT * this.rate; for (const p of this.all) if (p.rest != null) p.rest -= DT * this.rate; }"),
  ("match.js", "if (card !== 'yellow') this.sendOff(p); }", "if (card !== 'yellow') this.sendOff(p); }\n    if ((!card || card === 'yellow') && !p.gk && this.teams[p.t].xi.filter(q => q.rest != null).length < 2) { p.out = true; p.rest = 900; if (this.ctrl === p) this.ctrl = this.live(p.t)[5]; }"),
  ("match.js", "  sendOff(p) { p.out = true;", "  comeBack(all) { for (const p of this.all) if (p.rest != null && (all || p.rest <= 0)) { p.rest = null; p.out = false; p.vx = p.vz = 0; p.act = null; p.run = 0; } }\n  sendOff(p) { p.out = true; p.rest = null;"),
  ("match.js", "this.state = 'dead'; this.release(); this.target = null;", "this.comeBack(false); this.state = 'dead'; this.release(); this.target = null;"),
  ("match.js", "own = p.t !== t; this.score[t]++;", "own = p.t !== t; this.score[t]++; const free = this.teams[1 - t].xi.filter(q => q.rest != null).isort((a, b) => a.rest - b.rest)[0]; if (free) free.rest = 0;"),
  ("match.js", "this.ev('shootout'); this.nextPen();", "this.ev('shootout'); this.comeBack(true); this.nextPen();"),
  ("ai.js", "export function shape(m, p) {\n  const T = m.teams[p.t], [, fx, fz] = T.form[p.i],", "const FW = /ST|W/;\nfunction standsFor(m, p) { if (p.out || !FW.test(p.a.role)) return p; const xi = m.teams[p.t].xi, gone = xi.filter(q => q.rest != null && !FW.test(q.a.role)); return gone[xi.filter(q => !q.out && FW.test(q.a.role)).indexOf(p)] ?? p; }\nexport function shape(m, p) {\n  const who = standsFor(m, p), role = who.a.role, T = m.teams[p.t], [, fx, fz] = T.form[who.i],"),
  ("ai.js", "near && p.a.role === 'CM' || near && p.a.role === 'ST'", "near && role === 'CM' || near && role === 'ST'"),
  ("ai.js", "if (/B/.test(p.a.role)) x =", "if (/B/.test(role)) x ="),
  ("ai.js", "if (att && /LB|RB/.test(p.a.role)", "if (att && /LB|RB/.test(role)")],
("extra", "js"): [
  ("match.js", "  get rate() {", "  get end() { return [45, 90, 105, 120][this.half - 1] * 60; }\n  get most() { return this.half > 2 ? 6 : 5; }\n  get rate() {"),
  ("match.js", "Math.min(this.half * 45, ", "Math.min(this.end / 60, "),
  ("match.js", "if (this.half === 2 && this.clock >= 90 * 60 + this.added || this.half === 1 && this.clock >= 45 * 60 + this.added)", "if (this.clock >= this.end + this.added)"),
  ("match.js", "this.half = 2; this.clock = 45 * 60; this.added = 0; this.dir = [-1, 1]; this.restart('kickoff', 1 - this.kick1, 0, 0);", "this.clock = this.end; this.half++; this.added = 0; this.dir = [this.dir[1], this.dir[0]]; if (this.half === 3) for (const p of this.all) if (!p.out) p.sta = Math.min(1, p.sta + .1); this.restart('kickoff', this.half === 3 ? this.kick1 : 1 - this.kick1, 0, 0);"),
  ("match.js", "const end = this.half * 45 * 60;", "const end = this.end;"),
  ("match.js", "endHalf() { this.release(); this.gt = 0; this.ev('whistle', { why: this.half === 1 ? 'half' : 'full' }); if (this.half === 1) {", "endHalf() { const level = this.mustWin && this.score[0] === this.score[1], more = this.half === 1 || this.half === 3 || this.half === 2 && level; this.release(); this.gt = 0; this.ev('whistle', { why: more ? 'half' : 'full' }); if (more) {"),
  ("match.js", "for (; n > 0 && T.subs < 5; n--)", "for (; n > 0 && T.subs < this.most; n--)"),
  ("match.js", "p.sta < .8)", "p.sta < (this.half > 2 ? .97 : .8))"),
  ("match.js", "this.teams[T].subs < 5 &&", "this.teams[T].subs < this.most &&")],
("press", "blood"): [
  ("match.blood", "    pub backpass: u64 = NO\n", "    pub backpass: u64 = NO\n    /// The team that gained the ball last, and when each team lost it.\n    pub had: u64 = NO\n    pub lost: [f64; 2] = [-99.0; 2]\n"),
  ("match.blood", "        m.offside(p)\n        return\n    }\n    let t = side(p)\n", "        m.offside(p)\n        return\n    }\n    let t = side(p)\n    if m.had == 1 - t { m.lost[1 - t] = m.t }\n    m.lost[t] = -99.0\n    m.had = t\n"),
  ("match.blood", "    m.state = .Dead\n    m.release()\n    m.target = NO\n", "    m.state = .Dead\n    m.had = NO\n    m.lost = [-99.0; 2]\n    m.release()\n    m.target = NO\n"),
  ("ai.blood", "let go = 1 + x.helpers()", "let go = 1 + x.helpers() + if m.t - m.lost[t] < 5.0 { 2 } else { 0 }")],
("bench", "blood"): [
  ("match.blood", "    pub yellow: u64 = 0\n    pub out: bool = false\n", "    pub yellow: u64 = 0\n    pub out: bool = false\n    /// On the penalty bench, and the seconds of the clock that are left there.\n    pub benched: bool = false\n    pub rest: f64 = 0.0\n"),
  ("match.blood", "    if m.state is .Play { m.clock += DT * m.rate() }\n", "    if m.state is .Play {\n        let gone = DT * m.rate()\n        m.clock += gone\n        for p in mut m.all {\n            if p.benched { p.rest -= gone }\n        }\n    }\n"),
  ("match.blood", "    let t = side(o)\n    if pen { m.restart(.Penalty,", "    if card is .None | .Yellow { m.punish(p) }\n    let t = side(o)\n    if pen { m.restart(.Penalty,"),
  ("match.blood", "/// A keeper who is sent off is replaced:", """/// Sends a field player to the penalty bench, if there is room.
priv fn Match.punish(mut m: Match, p: u64) {
    let t = side(p)
    let n: u64 = 0
    for q in t * 11..t * 11 + 11 {
        if m.all[q].benched { n += 1 }
    }
    if is_keeper(p) || n >= 2 { return }
    m.all[p].out = true
    m.all[p].benched = true
    m.all[p].rest = 900.0
    if m.ctrl == p { m.ctrl = m.nth_live(t, 5) }
}

/// The players whose time is over return from the penalty bench; with `all`, everybody.
priv fn Match.return_players(mut m: Match, all: bool) {
    for p in mut m.all {
        if !p.benched || !all && p.rest > 0.0 { continue }
        p.benched = false
        p.out = false
        p.vx = 0.0
        p.vz = 0.0
        p.run = 0.0
        p.act = Action {}
    }
}

/// Team `t` conceded a goal: the player with the smallest rest may return.
priv fn Match.pardon(mut m: Match, t: u64) {
    let best = NO
    for p in t * 11..t * 11 + 11 {
        if m.all[p].benched && (best == NO || m.all[p].rest < m.all[best].rest) { best = p }
    }
    if best != NO { m.all[best].rest = 0.0 }
}

/// A keeper who is sent off is replaced:"""),
  ("match.blood", "pub fn Match.send_off(mut m: Match, p: u64) {\n    m.all[p].out = true\n", "pub fn Match.send_off(mut m: Match, p: u64) {\n    m.all[p].out = true\n    m.all[p].benched = false\n"),
  ("match.blood", "    m.state = .Dead\n    m.release()\n    m.target = NO\n", "    m.return_players(false)\n    m.state = .Dead\n    m.release()\n    m.target = NO\n"),
  ("match.blood", "    m.score[t] += 1\n", "    m.score[t] += 1\n    m.pardon(1 - t)\n"),
  ("match.blood", "        m.tell(Event { kind: .Shootout })\n", "        m.tell(Event { kind: .Shootout })\n        m.return_players(true)\n"),
  ("ai.blood", "pub fn Match.shape(m: Match, p: u64) -> Post {", """/// The missing player for whom forward `p` covers, or `p`.
priv fn Match.stands_for(m: Match, p: u64) -> u64 {
    if m.all[p].out || !m.role(p).is_forward() { return p }
    let t = side(p)
    let before: u64 = 0
    for q in t * 11..p {
        if !m.all[q].out && m.role(q).is_forward() { before += 1 }
    }
    for q in t * 11..t * 11 + 11 {
        if !m.all[q].benched || m.role(q).is_forward() { continue }
        if before == 0 { return q }
        before -= 1
    }
    p
}

pub fn Match.shape(m: Match, p: u64) -> Post {"""),
  ("ai.blood", "    let form = place_of(m.tactic[t].form, i)\n", "    let who = m.stands_for(p)\n    let form = place_of(m.tactic[t].form, who % 11)\n"),
  ("ai.blood", "    let role = m.role(p)\n    let x = if att", "    let role = m.role(who)\n    let x = if att"),
  ("ai.blood", "m.set_piece_post(p, form) is", "m.set_piece_post(p, form, m.role(who)) is"),
  ("ai.blood", "priv fn Match.set_piece_post(m: Match, p: u64, form: Place)", "priv fn Match.set_piece_post(m: Match, p: u64, form: Place, role: Role)"),
  ("ai.blood", "if near && m.role(p) is .Cm | .St {", "if near && role is .Cm | .St {")],
("extra", "blood"): [
  ("match.blood", "priv fn Match.rate(m: Match)", "/// The regular end of the present half on the clock.\npriv fn Match.half_end(m: Match) -> f64 { if m.half <= 2 { m.half.to_f64() * HALF_TIME } else { 2.0 * HALF_TIME + (m.half - 2).to_f64() * 900.0 } }\n\n/// The most substitutions of a team.\npriv fn Match.max_subs(m: Match) -> u64 { if m.half > 2 { 6 } else { 5 } }\n\npriv fn Match.rate(m: Match)"),
  ("match.blood", "    let ok = m.subs[side(p)] < 5 &&", "    let ok = m.subs[side(p)] < m.max_subs() &&"),
  ("match.blood", "        if m.subs[t] >= 5 { return }", "        if m.subs[t] >= m.max_subs() { return }"),
  ("match.blood", "    for s in 0..2 {\n        if m.clock > 57.0 * 60.0", "    let tired = if m.half > 2 { 0.97 } else { 0.8 }\n    for s in 0..2 {\n        if m.clock > 57.0 * 60.0"),
  ("match.blood", "m.all[p].sta < 0.8 })", "m.all[p].sta < tired })"),
  ("match.blood", "&& m.subs[s] < 5 && m.rnd()", "&& m.subs[s] < m.max_subs() && m.rnd()"),
  ("match.blood", "{ (m.half * 45).to_f64().minimum(", "{ (m.half_end() / 60.0).minimum("),
  ("match.blood", "if m.clock >= m.half.to_f64() * HALF_TIME + m.added {", "if m.clock >= m.half_end() + m.added {"),
  ("match.blood", "            m.half = 2\n            m.clock = HALF_TIME\n            m.added = 0.0\n            m.dir = [-1.0, 1.0]\n            m.restart(.Kickoff, 1 - m.kick1, 0.0, 0.0)\n", """            m.clock = m.half_end()
            m.half += 1
            m.added = 0.0
            m.dir = [m.dir[1], m.dir[0]]
            if m.half == 3 {
                for p in mut m.all {
                    if !p.out { p.sta = (p.sta + 0.1).minimum(1.0) }
                }
            }
            m.restart(.Kickoff, if m.half == 3 { m.kick1 } else { 1 - m.kick1 }, 0.0, 0.0)
"""),
  ("match.blood", "    let end = m.half.to_f64() * HALF_TIME\n", "    let end = m.half_end()\n"),
  ("match.blood", "    m.whistle(if m.half == 1 { .Half } else { .Full })\n    if m.half == 1 {\n", "    let level = m.must_win && m.score[0] == m.score[1]\n    let more = m.half == 1 || m.half == 3 || m.half == 2 && level\n    m.whistle(if more { .Half } else { .Full })\n    if more {\n"),
  ("match.blood", "    } else if m.must_win && m.score[0] == m.score[1] {\n", "    } else if level {\n")],
}
MISTAKE = { # mistakes that an agent could make: at least one for each part of the text that a match can show
("lead", "js"): [("forwards do not help", "ai.js", "(holds(m, t) || !/ST|W/.test(p.a.role))", "!/ST|W/.test(p.a.role)")],
("lead", "blood"): [("forwards do not help", "ai.blood", "|| m.role(p).is_forward() && !m.holds(t) { continue }", "|| m.role(p).is_forward() { continue }")],
("press", "js"): [("restart does not end it", "match.js", "this.lost = [-99, -99]; this.release();", "this.lost ??= [-99, -99]; this.release();")],
("press", "blood"): [("restart does not end it", "match.blood", "    m.had = NO\n    m.lost = [-99.0; 2]\n", "    m.had = NO\n")],
("bench", "js"): [
  ("three on the bench", "match.js", ".length < 2)", ".length < 3)"),
  ("not for a yellow card", "match.js", "(!card || card === 'yellow') && !p.gk", "!card && !p.gk"),
  ("not for a penalty", "match.js", "&& !p.gk && this.teams", "&& !p.gk && !pen && this.teams"),
  ("the control moves to another player", "match.js", "p.rest = 900; if (this.ctrl === p) this.ctrl = this.live(p.t)[5]; }", "p.rest = 900; }"),
  ("the clock at half-time changes the rest", "match.js", "this.half = 2; this.clock = 45 * 60;", "for (const p of this.all) if (p.rest != null) p.rest += this.clock - 45 * 60; this.half = 2; this.clock = 45 * 60;"),
  ("return without a restart", "match.js", "p.rest -= DT * this.rate; }", "p.rest -= DT * this.rate; this.comeBack(false); }"),
  ("old speed", "match.js", "p.vx = p.vz = 0; p.act = null; p.run = 0;", "p.act = null; p.run = 0;"),
  ("old run", "match.js", "p.act = null; p.run = 0;", "p.act = null;"),
  ("a goal changes nothing", "match.js", "if (free) free.rest = 0;", ""),
  ("a goal frees the largest rest", "match.js", "a.rest - b.rest)", "b.rest - a.rest)"),
  ("a goal skips a rest of 0", "match.js", "filter(q => q.rest != null).isort", "filter(q => q.rest > 0).isort"),
  ("no return at the shoot-out", "match.js", "this.comeBack(true); ", ""),
  ("cover with the own role", "ai.js", "role = who.a.role,", "role = p.a.role,"),
  ("cover also for a forward", "ai.js", "q.rest != null && !FW.test(q.a.role)", "q.rest != null"),
  ("cover also for a player who was sent off", "ai.js", "q.rest != null && !FW", "q.out && !FW"),
  ("the last forward covers first", "ai.js", ".indexOf(p)]", ".reverse().indexOf(p)]")],
("bench", "blood"): [
  ("three on the bench", "match.blood", "|| n >= 2 {", "|| n >= 3 {"),
  ("not for a yellow card", "match.blood", "if card is .None | .Yellow { m.punish(p) }", "if card is .None { m.punish(p) }"),
  ("not for a penalty", "match.blood", "if card is .None | .Yellow { m.punish(p) }", "if !pen && card is .None | .Yellow { m.punish(p) }"),
  ("the control moves to another player", "match.blood", "    m.all[p].rest = 900.0\n    if m.ctrl == p { m.ctrl = m.nth_live(t, 5) }\n", "    m.all[p].rest = 900.0\n"),
  ("the clock at half-time changes the rest", "match.blood", "            m.half = 2\n", "            m.half = 2\n            for p in mut m.all { p.rest += m.clock - HALF_TIME }\n"),
  ("return without a restart", "match.blood", "            if p.benched { p.rest -= gone }\n        }\n", "            if p.benched { p.rest -= gone }\n        }\n        m.return_players(false)\n"),
  ("old speed", "match.blood", "        p.out = false\n        p.vx = 0.0\n        p.vz = 0.0\n", "        p.out = false\n"),
  ("old run", "match.blood", "        p.run = 0.0\n        p.act = Action {}\n", "        p.act = Action {}\n"),
  ("a goal changes nothing", "match.blood", "    m.pardon(1 - t)\n", ""),
  ("a goal frees the largest rest", "match.blood", "m.all[p].rest < m.all[best].rest", "m.all[p].rest > m.all[best].rest"),
  ("a goal skips a rest of 0", "match.blood", "if m.all[p].benched && (best", "if m.all[p].benched && m.all[p].rest > 0.0 && (best"),
  ("no return at the shoot-out", "match.blood", "        m.return_players(true)\n", ""),
  ("cover with the own role", "ai.blood", "    let role = m.role(who)\n", "    let role = m.role(p)\n"),
  ("cover also for a forward", "ai.blood", "if !m.all[q].benched || m.role(q).is_forward() { continue }", "if !m.all[q].benched { continue }"),
  ("cover also for a player who was sent off", "ai.blood", "if !m.all[q].benched || m.role(q)", "if !m.all[q].out || m.role(q)"),
  ("the last forward covers first", "ai.blood", "for q in t * 11..p {", "for q in p + 1..t * 11 + 11 {")],
("extra", "js"): [
  ("also without a needed winner", "match.js", "const level = this.mustWin && ", "const level = "),
  ("the minute of a goal", "match.js", "Math.min(this.end / 60, ", "Math.min(this.half * 45, "),
  ("the end after a goal", "match.js", "if (this.clock >= this.end + this.added) return", "if (this.clock >= Math.min(this.half, 2) * 45 * 60 + this.added) return"),
  ("the length of a half", "match.js", "const end = this.end;", "const end = this.half * 45 * 60;"),
  ("the reason of the whistle", "match.js", "why: more ? 'half'", "why: this.half === 1 ? 'half'"),
  ("no change of ends", "match.js", "this.dir = [this.dir[1], this.dir[0]];", "this.dir = [-1, 1];"),
  ("the team that kicks off", "match.js", "this.half === 3 ? this.kick1 : 1 - this.kick1", "1 - this.kick1"),
  ("no rest", "match.js", "if (this.half === 3) for", "if (this.half === 9) for"),
  ("rest in each break", "match.js", "if (this.half === 3) for", "for"),
  ("rest above 1", "match.js", "Math.min(1, p.sta + .1)", "p.sta + .1"),
  ("the limit in one place only", "match.js", "T.subs < this.most; n--", "T.subs < 5; n--"),
  ("the limit in the other place only", "match.js", "this.teams[T].subs < this.most &&", "this.teams[T].subs < 5 &&"),
  ("the old stamina for a substitution", "match.js", "(this.half > 2 ? .97 : .8)", ".8"),
  ("no half 4 after a goal in half 3", "match.js", "this.half === 3 || this.half === 2 && level", "this.half < 4 && level")],
("extra", "blood"): [
  ("also without a needed winner", "match.blood", "let level = m.must_win && ", "let level = "),
  ("the minute of a goal", "match.blood", "(m.half_end() / 60.0).minimum(", "(m.half * 45).to_f64().minimum("),
  ("the end after a goal", "match.blood", "if m.clock >= m.half_end() + m.added {", "if m.clock >= m.half_end().minimum(2.0 * HALF_TIME) + m.added {"),
  ("the length of a half", "match.blood", "    let end = m.half_end()\n", "    let end = m.half.to_f64() * HALF_TIME\n"),
  ("the reason of the whistle", "match.blood", "m.whistle(if more {", "m.whistle(if m.half == 1 {"),
  ("no change of ends", "match.blood", "m.dir = [m.dir[1], m.dir[0]]", "m.dir = [-1.0, 1.0]"),
  ("the team that kicks off", "match.blood", "if m.half == 3 { m.kick1 } else { 1 - m.kick1 }", "1 - m.kick1"),
  ("no rest", "match.blood", "            if m.half == 3 {\n", "            if m.half == 9 {\n"),
  ("rest in each break", "match.blood", "            if m.half == 3 {\n", "            if m.half > 1 {\n"),
  ("rest above 1", "match.blood", "(p.sta + 0.1).minimum(1.0)", "p.sta + 0.1"),
  ("the limit in one place only", "match.blood", "if m.subs[t] >= m.max_subs()", "if m.subs[t] >= 5"),
  ("the limit in the other place only", "match.blood", "m.subs[s] < m.max_subs()", "m.subs[s] < 5"),
  ("the old stamina for a substitution", "match.blood", "{ 0.97 }", "{ 0.8 }"),
  ("no half 4 after a goal in half 3", "match.blood", "m.half == 3 || m.half == 2 && level", "m.half < 4 && level")],
}
if sys.argv[1] == "mistakes": print("\n".join(f"{t} {l} {i} {m[0]}" for (t, l), k in MISTAKE.items() for i, m in enumerate(k))); sys.exit()
task, lang, folder = sys.argv[1:4]
for f, a, b in S[task, lang] + ([MISTAKE[task, lang][int(sys.argv[4])][1:]] if len(sys.argv) > 4 else []):
    p = os.path.join(folder, f); s = open(p, encoding="utf8", newline="").read()
    if s.count(a) != 1: sys.exit(f"{f}: {s.count(a)} places for {a[:60]!r}")
    open(p, "w", encoding="utf8", newline="").write(s.replace(a, b))
