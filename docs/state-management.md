# State Management

## What Is State?

State is data that can change over time and causes the UI to update when it changes.

**Analogy:** Think of state like a whiteboard in a classroom. When the teacher writes something new on the board, everyone in the room sees the update immediately. In React, when state changes, every component that reads that state re-renders with the new value.

---

## What State Does This Game Need?

Defined in `src/types/game.ts` as the `GameState` interface:

| Field | Type | Description |
|---|---|---|
| `phase` | `GamePhase` | What the game is currently doing |
| `pattern` | `ButtonColor[]` | The full sequence for this run |
| `playerIndex` | `number` | How far through the pattern the player has gotten |
| `round` | `number` | Current round number (starts at 1) |
| `score` | `number` | Points earned this session |
| `highScore` | `number` | Best score ever (loaded from localStorage) |
| `activeButton` | `ButtonColor \| null` | Which button is lit during playback; null when none |

---

## Game Phases

Defined in `src/types/game.ts` as `GamePhase`:

```ts
type GamePhase = 'idle' | 'showing' | 'input' | 'result'
```

The game is a **state machine** — it can only be in one phase at a time, and each phase determines what is allowed to happen.

```
idle ──► showing ──► input ──► (all correct → showing next round)
                          └──► (wrong       → idle, show game over)
```

| Phase | What's Happening | Can Player Click Buttons? |
|---|---|---|
| `idle` | Game hasn't started or just ended | Only the Start button |
| `showing` | Pattern is playing back | No — locked |
| `input` | Player is repeating the pattern | Yes |
| `result` | Brief pause for feedback | No |

---

## Button Colors

Defined in `src/types/game.ts` as `ButtonColor`:

```ts
type ButtonColor = 'red' | 'blue' | 'green' | 'yellow'
```

This type is used as the element type of `pattern[]` and as the value of `activeButton`. By using a type instead of plain strings, TypeScript will catch any typo like `'redd'` or `'Red'` immediately.

---

## Constants

Defined in `src/constants/game.ts`:

| Constant | What It Holds |
|---|---|
| `BUTTON_CONFIGS` | Array of 4 `ButtonConfig` objects — label, cssVar, glowVar for each button |
| `TIMING` | Millisecond values for button lit duration, gap, delays |
| `BUTTON_COLORS` | `['red', 'blue', 'green', 'yellow']` — derived from BUTTON_CONFIGS |
| `INITIAL_GAME_STATE` | The starting value of GameState (phase: 'idle', empty pattern, etc.) |

---

## Where State Lives

All game state is managed inside a single custom hook: `useGameLogic` (built in Phase 4).

`App` calls this hook and passes values down to child components as **props**.

```
useGameLogic  ← owns all state, all logic
     ↓ returns { state, startGame, handleButtonClick }
    App
     ↓ passes props
  GameBoard
     ↓ passes props
  GameButton, StatusMessage, ScoreDisplay
```

*Updated: Phase 2 — types and constants implemented.*
