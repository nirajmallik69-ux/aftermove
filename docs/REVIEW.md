# Reading a game review

[Open Aftermove](https://nirajmallik69-ux.github.io/aftermove/) · [Troubleshooting](../SUPPORT.md)

1. Choose a completed game from a Chess.com archive, a public Lichess username or game link, or a single PGN. Start with the normal chess position. Variations in parentheses are skipped.
2. Choose **Next** to step through the main line. Use the graph to jump to a position or **Next error** to cycle through flagged moves.
3. **Best move** previews the suggested alternative when available. **Return to game** restores the played line. **Summary** lists flagged moves. **Share** lets you inspect, copy or download the PGN.

## Interpreting the score

Positive display scores favor White. A change from +0.4 to −1.2 means Black gained the advantage. A mate score indicates a forced line at the engine's search limit. A legal move can have a different evaluation on a deeper search.

Stockfish runs locally at maximum skill. Depth 18 is the default ceiling. The other choices are 14, 22 and 24. Each position also has a time budget, so a search can finish before its depth limit. Forced moves and positions inside known opening lines get shorter searches. Device speed and game length affect the total time.

## Why a move received a label

The [grader](../src/core/grades.js) converts the two engine scores into expected points from the mover's perspective. An ordinary move losing 0.08 expected points loses eight percentage points, which falls in the Inaccuracy band.

| Ordinary move | Expected points lost |
| --- | --- |
| Excellent | 0 to 2 percentage points |
| Good | More than 2 through 5 |
| Inaccuracy | More than 5 through 10 |
| Mistake | More than 10 through 20 |
| Blunder | More than 20 |

Special cases take priority over those bands.

- **Book** matches a position from the opening database. A transposition can rejoin a line. Terminal positions and forced-mate exceptions take precedence.
- **Best** matches the engine's first choice. **Great** can reward a best move after a large swing.
- **Brilliant** looks for a strong move that appears to offer material. The heuristic can count an existing hanging piece.
- **Miss** can flag a lost forced mate. Allowing a new forced mate can count as a blunder.

Accuracy combines arithmetic and harmonic averages of estimated move quality. The displayed game rating also depends on available player ratings and the result. It is a single-game estimate. Aftermove has no access to a provider's private grading system and never changes a player's official rating.

## Limits

Use the tool after play. Standard chess from the starting position is supported. Variants, arbitrary starting FENs and draw claims are outside the review model. The basic offline engine searches shallowly and can overlook tactics.
