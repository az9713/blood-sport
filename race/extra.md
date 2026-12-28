
## The rule: extra time

A match that needs a winner (`mustWin` or `must_win`) and is level after the second half gets extra time before a shoot-out. All other matches stay as they are.

1. **Two more halves.** `half` becomes 3 and then 4. Half 3 goes from minute 90 to 105 of `clock`, and half 4 from minute 105 to 120. The fourth half always follows the third.
2. **The end of a half.** Everything that now depends on the regular end of a half uses the end of the present half: minute 45, 90, 105 or 120. This includes the added time, which the match draws in each half in the same way as now, the end of a half after a goal, and the highest minute that a goal can get.
3. **Breaks.** The break before half 3 and the break before half 4 are the same as the break at half-time, with the same state, length and events. The whistle at the end of a half has the reason "half" if another half follows, and "full" if not.
4. **After a break.** `clock` starts at the regular start of the new half, and `added` is 0. The teams change ends in each break. The team that kicks off in half 1 also kicks off in half 3, and the other team kicks off in halves 2 and 4.
5. **Rest.** In the break before half 3, directly before the kick-off is prepared, the stamina `sta` of each player who is not `out` grows by 0.1, but not above 1.
6. **Substitutions.** While `half` is 3 or 4, a team can have made six substitutions instead of five. This applies to each place that checks the limit. The computer also substitutes earlier in these two halves: where `restart` now looks for a field player with a stamina below 0.8, it looks for one below 0.97.
7. **The end.** If the teams are level after half 4 and the match still needs a winner, the shoot-out starts as it does now. If not, the match is finished.
