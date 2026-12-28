# Second trial: written before the runs

- **Tasks:** `bench.md` (penalty bench) and `extra.md` (extra time), each with `common.md`. Two languages, one run for each. 4 runs in total.
- **Why these two:** the rules now assume that a player who leaves never returns, and that a match has two halves. Each task breaks one of these assumptions, which many places in the code share. The tasks were not chosen to suit one language.
- **Pass:** the original tests pass, and 24 of 24 matches are equal to the correct solution in each number and each event of each step. One different match is a fail.
- **Matches:** chosen from what happens in them with the old rules only: matches with many fouls, and matches that are level after the second half. The lists are in `test.sh`. For `bench`, two matches (5221 and 5332) were added later: in the correct solution, a player is on the bench there when the shoot-out starts. For `extra`, two matches have no extra time.
- **One changed test:** for `extra`, the test "a drawn knock-out match ends with a shoot-out winner" starts from half 4, not half 2. It passes with the old and the new rules. The agents get the changed test.
- **What I expect:** the Blood compiler refuses errors of form and types. It accepts a wrong football rule. Each of the 30 planted Blood mistakes for these two tasks compiles, so the compiler finds none of them. The hidden tests find all 30, and the 30 in JavaScript. If the languages differ, I expect it in tokens and time, not in correct rules.
- **What the trial can show:** whether the tasks are still too easy. One run for each cell cannot compare the languages.
- **Not covered:** no match has a foul by a keeper that is whistled, so the tests do not check that a keeper stays on the pitch.
