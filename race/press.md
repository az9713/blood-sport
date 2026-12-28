
## The rule: counter-press

A team that loses the ball tries to win it back at once.

1. **Memory.** The match remembers which team gained the ball last. A player gains the ball in the function `gain`, but not if that function finds the player offside. At the start of the match, and at each call of `restart`, the match remembers nobody.
2. **Start.** When a player gains the ball and the match remembers the other team, that other team starts a counter-press at the current `t`. A new start replaces an old one.
3. **End.** A team counter-presses while `t - start < 5`, where `start` is the `t` of its start. Calculate it in this form, because a different form can round differently. It also ends when a player of the team gains the ball, and at each call of `restart`.
4. **Effect.** When an opponent has the ball, the team decides ten times per second which field players press, in the order of the time that they need. Now the first one gets the job `press`, and the next one gets the job `cover`. In a counter-press, two more players get `press`: the first three get `press`, and the fourth gets `cover`. If there are fewer players in the list, only those get a job. The rule for the keeper who rushes out does not change.
