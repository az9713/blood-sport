# Mistakes about Blood 0.0.25 in `coach/`

The messages are copied from the output of the tools. `...` shows where a message is cut. Line numbers are those of the
code at that time. "Found by" names the tool that showed the mistake first.

## Found by the compiler or its tools

1. **The server got `caps: []`, but its package `http` needs capabilities.** Found by `blood pkg lock`:
   `cannot grant 'http' capabilities .Clock, .Fs, .Net, .Process, .Random, .Scheduler: package 'coach' own caps ceiling does not include .Clock, .Fs, .Net, .Process, .Random, .Scheduler`
   Corrected by: the message.
2. **I left out `.Random`, because I thought that this server does not need it.** Found by `blood pkg`:
   `cannot grant 'http' capability '.Random': package 'coach' own caps ceiling does not include '.Random'`
   I then removed it after the lock file existed. `blood check` said:
   ``error: package.lock: `http` exceeds its package.blood edge: capability Random``
   Corrected by: the messages. All six are necessary.
3. **I did not know that packages below `http` need their own grants in the workspace file.** Found by `blood pkg`:
   `` `schedule` exceeds its package.blood edge: transitive dep 'schedule' (via http -> schedule) requires caps: [] and allow_ffi: false unless a root Grant approves this tree (blake3:...)``
   Corrected by: the message, and the lines that `blood pkg lock` and `blood pkg add http --dry-run` print.
4. **I wrote a `Grant` with `caps: []`.** Found by `blood pkg`: `'grants' wants a Grant approving caps or allow_ffi`
   Corrected by: the same printed lines as in 3.
5. **I put a loop value into an array (test code).** `after([INIT, line])`, with `line` from `for line in [...]`. Found by `blood test`:
   `[access] rejected view_escapes: borrowed view (borrowed at expr 1) (...) at core/advice_tests.blood:72:29 (expr 18)`
   Corrected by: the hint, `line.clone()`.
6. **I used `type X = Y` as an alias.** Found by `blood test`, which loads the workspace:
   ``[load] rejected unsupported_type: `type SharedState` needs a rule after `where`; to wrap a T with no rule, write `struct SharedState { raw: T }` ``
   Corrected by: the message. I did not use the `struct`; I wrote the full type at each place.
7. **I wrote `const PAID: [str] = [...]`.** Found by `blood check`:
   `[access] rejected view_escapes: borrowed view (borrowed at expr 0) (coach:coach.PAID) at server/main.blood:18:21 (expr 0)`
   The hint did not help: it speaks of `.clone()`, `move` and `from {}`. Corrected by: a type with a length, `[str; 11]`.
8. **I called `cmd.arg(a)`, `cmd.in_dir(...)` and `cmd.timeout(...)` as methods.** Found by `blood check`, in two steps:
   ``[check] rejected dot_call: no method `.arg` on `std.sys.Command` `` and then ``no method `.in_dir` on `std.sys.Command` ``
   No hint. The compiler did not get to report `.timeout`; I changed it together with `.in_dir`.
   Corrected by: the fields `args`, `cwd` and `timeout_ns`. The source shows that the three names are free functions:
   `std.sys.arg(mut cmd, a)`, `std.sys.in_dir(mut cmd, cwd)`, `std.sys.timeout(mut cmd, ns)`.
9. **I wrote `needs { std.sys.Host }` on `main`.** That is the full machine, with the terminal. Found by `blood check`:
   ``[check] rejected service_wiring: cannot provide `std.sys.Tty`: package does not declare capability `.Tty` (coach.main)``
   Corrected by: the hint ("provide only the needed layers"). `main` now names eight services.
10. **I moved a borrowed `str` parameter into a list.** Found by `blood check`:
    ``[access] rejected moved_read_param: cannot move out of read parameter `prompt`; parameter 2 is a read borrow; its value is moved into an owned result here ...``
    Corrected by: the hint, `move prompt: str`.
11. **The worker task was not ended if the server failed.** Found by `blood check`:
    ``[access] rejected linear_not_consumed: linear value `worker` must be consumed before scope exit (coach:coach.run)``
    Corrected by: the hint ("consume `worker` on every exit path") and a `defer`. This was also an error in the logic, not only in the form.
12. **`Chance`, `Role` and `Player` had no `@derive(Copy)`.** Found by `blood lint` (three findings, in two runs):
    `` lint[unmarked_copy] (advice.Chance): `struct` holds only values that copy, and is not declared `@derive(Copy)` ``
    Corrected by: the lint text.

## Found only when the program ran

`blood check` and `blood build` accept all three.

13. **I guessed the route pattern `"/{*path}"`.** The correct form is `"/*path"`. The server ended immediately after it printed its address.
    My own code hid the cause: it prints `coach: the server cannot start` for each `RouteConflict`.
    Before this, I built a trial server with this pattern and wrote in my notes that the pattern "works". I had only built it. A build does not check patterns.
    Corrected by: the documentation of `RouteConflict` and the tests of the `http` package.
14. **I gave two routes (`"/"` and the one for all files) the same id.** `RouteConflict` has the case `DuplicateRouteId`.
    I corrected 13 and 14 in one step, after one failed start. Thus the first run did not show which of the two was the cause.
    Later I put each one back alone: with each one alone, `check` and `build` pass and the server ends at start.
    Corrected by: the documentation of `RouteConflict`.
15. **I expected that a `"""` text ends with a line break if the closing quotes are on their own line.** It does not.
    The JSON with the match data was thus on the last line of the instructions. The judge failed when it read the prompt.
    Corrected by: a look at the printed prompt; I added `\n`.

## What the compiler says about capabilities

**`core` has `caps: []`.**

- A file read in a function without `needs`:
  ``[check] rejected service_wiring: this call needs `std.sys.Fs`, which the enclosing definition does not hold — write `needs { std.sys.Fs }` on it, or provide it at the root (advice.prompt)``
- The same, if the function has `needs { std.sys.Fs }`: the same message, now for its caller (here a test).
- The same, if the function provides `std.sys.Host` itself:
  ``[check] rejected service_wiring: `std.sys.Host` is the whole machine, and only a program root grants it: ...``

These three messages come from the rule for services. They do not name `caps`.

**A `main` with `needs { std.sys.Fs }` in `core`.** This is an observation about the tools:

- Without `entry` in `package.blood`, `blood check` says `ok: check`. `blood build advice.main` refuses, but the message does not name the capability:
  `[solve] unsupported generics (advice:advice.main) (in core/advice.blood:87:1)`
- With `entry: "advice.main"`, `blood check` refuses:
  ``[check] rejected service_wiring: cannot provide `std.sys.Fs`: package does not declare capability `.Fs` (advice.main)``

**`server` has eight capabilities.** `check.sh` removes one at a time, and `blood check` refuses each time:

- `.Clock`, `.Fs`, `.Net`, `.Process`, `.Random`, `.Scheduler`, for example:
  `error: server/package.blood: server/package.blood: cannot grant 'http' capability .Random: exceeds own caps ceiling`
- `.Env`, `.Stdio`, for example:
  ``[check] rejected service_wiring: cannot provide `std.sys.Env`: package does not declare capability `.Env` (coach.main)``
- `.Tty`, which is not in the list and which `main` then asks for:
  ``[check] rejected service_wiring: cannot provide `std.sys.Tty`: package does not declare capability `.Tty` (coach.main)``

For the first six, the test shows only that `http` needs them. It does not show which of them the code of `coach` uses itself.

## Mistakes that are not about Blood

- The first fake `claude` printed its events before it wrote its process numbers. Six "stop" tests failed because of this.
- The judge gave `--claude` two times. The program refused: `the argument '--claude <PATH>' cannot be used multiple times`
- The judge measured time with a clock that can be set. The "slow answer" test failed once in `check.sh`. In a load test it failed
  in six judges, each with about 0.38 s measured for a limit of 2 s. A step of the WSL clock is probable, not proven.
  The judge now uses a monotonic clock. The failure did not occur in the three full runs of `check.sh` after that.
- The first judge could not see if the time limit is for the complete call or for each read. A review found this gap.
  The program was correct; a test for it now exists.
