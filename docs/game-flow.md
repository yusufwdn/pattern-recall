# Game Flow

## Full Game Loop

```
1. Player opens the app
        ↓
2. Game shows IDLE screen
   → "Press Start to Play!"
   → Start button visible
        ↓
3. Player clicks Start
        ↓
4. Game enters SHOWING phase
   → pattern grows by 1 (random button added)
   → each button in pattern lights up with a delay between them
   → player cannot click during this phase
        ↓
5. Game enters INPUT phase
   → "Your turn! Repeat the pattern."
   → player clicks buttons one at a time
        ↓
6a. Each click is CORRECT so far
   → continue waiting for more input
   → if all clicks correct: go to step 4 (next round)
        ↓
6b. A click is WRONG
   → game enters RESULT phase
   → "Oops! Try again."
   → show final score
   → go back to step 2 (IDLE)
```

## Round Progression

| Round | Pattern Length | Example |
|---|---|---|
| 1 | 1 | Red |
| 2 | 2 | Red → Blue |
| 3 | 3 | Red → Blue → Red |
| 4 | 4 | Red → Blue → Red → Green |
| ... | ... | ... |

Each new round appends **one random button** to the existing pattern. The pattern is never regenerated from scratch — only extended.

## Timing (Pattern Playback)

| Setting | Value | Reason |
|---|---|---|
| Button lit duration | 600ms | Long enough to see clearly |
| Gap between buttons | 200ms | Brief pause so buttons feel distinct |
| Delay before input phase | 400ms | Gives player a moment to get ready |

These values will live as constants in the code so they are easy to adjust.

## Scoring

- Score increases by 1 for each correct complete round.
- Score resets to 0 on game over.
- High score is saved to `localStorage` so it persists between sessions.

*This document will be updated as features are implemented.*
