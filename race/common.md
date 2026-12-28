# Task: one new rule for a football game

This folder has the rules of a computer football game: 11 against 11, 60 steps per second, no drawing. Add the rule below.

- Everything that the rule does not name stays the same to the last bit. This includes the number and the order of the random numbers that the match draws.
- The rule is valid for both teams, and it makes no difference if the computer or a user controls the team.
- Keep the names and the meaning of the existing fields, functions and exports. You can add new ones, but no new kind of state, event, job or restart.
- The existing tests must pass. Hidden tests play complete matches, with and without a user, and compare the state of the match and its events after each step with a correct solution. All of them come from this text. If your version has tactics for the teams, the tests use the normal tactic.
- Use only the language and its standard library.

`t` is the time of the match in seconds, and `clock` is the time that the scoreboard shows, also in seconds. "Attacking" has the meaning that the function `shape` gives it now.
