# Mistakes in the port of the football rules to Blood 0.0.25

Each line is one mistake of the agent, what found it, and what helped. The messages are copied from the terminal; "..." marks a cut. A "probe" is a small test package that the agent wrote first to learn the language.

## Step 1: the rules

### Found by the compiler

1. Probe: `let q = mut g.men[k]`, a local name for a place that can change. `[load] rejected syntax_error: 'mut' can't start this expression: it goes before a parameter, an argument or a loop's list...` The message told the rule. Blood has no such local name; the code uses the full path or a helper function.
2. Probe: `.to_u64()` on an enum. `[check] rejected dot_call: no method '.to_u64' on 'probe.Act'`. The hint (`parse_u64`) did not help. The agent found `std.EnumTag` and `.tag()` in the source of the library.
3. Probe: `std.mem.transmute`. `[load] rejected unbound_name`. It does not exist. Not needed after `.tag()`.
4. Probe: `[Man {}; 22]` with a type that is not `Copy`. `[access] rejected not_copyable: '[x; n]' copies 'x'...` The message named `@derive(Copy)`.
5. Probe: a field `Option<f64>` in a record of an exported function. `[contract] rejected extern_signature: ... a record crosses only when flat ...` The message did not name the field. A test with one field found it. The port uses special numbers (-99 for "no angle") instead of `Option` in the state.
6. Probe: a library build with an entry that does not exist. `error: not found: definition 'probe.root'`. The agent made the same mistake again later in `check.sh` (`football.root`).
7. A constant as the length of an array, `[f64; SHARED]`, in 3 files. `[load] rejected syntax_error: expected a written-out number as the array's length, as in '[u8; 4]' or '[0; 4]' ...` The message told the rule. The numbers are now written two times: as a constant and in the type.
8. `(0.0).maximum(x)`, a number without a type before a method. `[check] rejected untyped_literal: the float literal has no type from its slot: ... suffix it ('0.0f64' or '0.0f32') ...` 18 definitions had it. For 11 of them the message named the suffix; for 7 it said only `type variable ?0 is still open here`.
9. A returned view of an element of a constant table. `[access] rejected view_escapes: borrowed view`. The hint named four corrections for values that have an owner; a constant has none. The function returns a copy now.
10. A method with the name `move`. `[load] rejected syntax_error: unsupported word in this position: move`. The place was exact, but the message did not say that `move` is a reserved word.
11. `Match` (18,848 bytes) without `Copy`, to prevent copies by accident. `[check] rejected type_argument: a type not declared '@derive(Copy)', which moves`. `MutPtr.write` accepts only `Copy` types, so `Match` is `Copy` again, and `blood lint` gives an advice about its size.
12. A `u64` where the seed is a `u32` (in a test). `[check] rejected type_mismatch: expected 'u32', found 'u64': convert it with '.to_u32()'`.
13. `rel[if c { 0 } else { 2 }]` (in a test). `[check] rejected untyped_literal`. The branches of an `if` in an index get no type.

The first check of the five files of the port refused 3 files for item 7. The next one refused 20 definitions: 18 for item 8, one for item 9, and one because a private method was called from another file (`[check] rejected dot_call: no method '.find_live' on 'football.Match'`; the message did not say that the method exists but is private). The check after that was clean.

### Found only by the judge

1. The original tests the name of an action with the pattern `/tumble/`. This also matches `stumble`. The port listed only `Tumble` in two places. `blood check`, `blood lint` and the build said nothing: the program was correct Blood with a wrong meaning. The first run of the judge gave 14 of 60 equal matches. After this one correction it gave 60 of 60.

### Found by a trap at run time

1. Probe: `fb_init` with a typed parameter on memory that was filled with 0xFF. `RuntimeError: unreachable`, trap code 9 (a byte that is not valid for a bool or an enum). In WebAssembly the text of the trap is not visible; the code is in the memory of the module. The function writes through a raw pointer now. This is one of the uses of `Unsafe`.
2. `blood trap: integer_overflow in football:football.Match.goal at match.blood:1294`, with a backtrace. The line was `saves -= 1` with 0 saves. An original test found it, after the judge had passed 60 matches. The original gives -1 there. The field is signed now.

### Not about Blood

1. `check.sh` could exit 0 when the judge missed the planted error, because the test ran in a background shell and its result was lost. The compiler and the judge cannot see this. A review found it.
2. A debug script gave the input of step n in place of step n - 1. For a short time the agent thought that the WebAssembly module was not deterministic. A test showed that it is.
3. `$` in a command for WSL was replaced by the wrong shell two times.
4. `blood fmt`. The command does not exist yet: `formatting is not implemented yet`.

## Step 2: tactics, forks, substitutions

### Found by the compiler

1. `n.min(go)` on `u64`, in two places. `[check] rejected dot_call: no method '.min' on 'u64'`. `f64` has this method. There was no hint. The code uses `if`.
2. `let q = view m.all[p]`. `[load] rejected syntax_error: 'view' goes on the type, not the value: write 'let x: view T = ...'`. The message gave the exact form.

### Found by a judge or by a trap

None.

### Not about Blood

1. In `check.sh`, the agent expected that one planted error makes one part of `judge/tactics.mjs` fail. Two parts failed, because the second part uses the substitutions of the first. The expectation was wrong, not the judge.
2. The first `judge/tactics.mjs` did not find a planted error: a fork that keeps its user. The test read the controlled player directly after the fork, where the field is empty, and a match with a user who does nothing ends too. A review asked for more planted errors, and this one showed the hole. The test now looks at the controlled player at the end of each fork.
3. Two guesses about speed were wrong, and the changes were removed. A shortcut for the turn of a player: 4.23 to 4.29 us a step without it and with it. No event records and no referee in `fb_run`: 4.24 to 4.27 us a step, against 4.25 to 4.28 before.
