# Implementation Log

A chronological record of what was built, why, and what was learned.

---

## Phase 1 — Project Setup and Architecture

**Date:** 2026-06-21

### What Was Built

- `package.json` — project identity and dependency list
- `vite.config.ts` — Vite build tool configuration
- `tsconfig.json` — TypeScript compiler configuration
- `index.html` — the single HTML shell; React mounts into `<div id="root">`
- `src/main.tsx` — entry point; calls `createRoot` to hand the DOM to React
- `src/App.tsx` — root component; currently shows a placeholder screen
- `src/index.css` — global styles and full CSS design system (variables for colors, spacing, typography)
- `src/vite-env.d.ts` — TypeScript declarations for Vite-specific types
- `docs/` folder with all 6 documentation files

### Why These Files Exist in This Order

The configuration files (`package.json`, `tsconfig.json`, `vite.config.ts`) must exist before any source code because:
- npm needs `package.json` to know what to install
- TypeScript needs `tsconfig.json` to know how to check types
- Vite needs `vite.config.ts` to know how to compile JSX

### Key Decisions

| Decision | Reason |
|---|---|
| Single `index.css` instead of CSS Modules | Simpler to understand for now; CSS Modules introduced when complexity justifies it |
| CSS variables for entire design system | One source of truth for all colors, sizes, and spacing |
| Nunito font | Rounded, friendly letterforms — appropriate for a kids' game |
| Dark background (`#0F0F1A`) | Makes glowing buttons pop dramatically; modern game aesthetic |
| Placeholder `App.tsx` | Confirms the project works before adding any game logic |

### Lessons Learned

- Vite cannot be scaffolded non-interactively when a non-empty directory is detected — files were created manually instead, which reveals exactly what a Vite project actually needs
- Every file in the initial setup has a specific job — nothing is boilerplate without purpose

---

---

## Phase 2 — Game Types and State Design

**Date:** 2026-06-21

### What Was Built

- `src/types/game.ts` — four TypeScript types: `ButtonColor`, `GamePhase`, `GameState`, `ButtonConfig`
- `src/constants/game.ts` — four constants: `BUTTON_CONFIGS`, `TIMING`, `BUTTON_COLORS`, `INITIAL_GAME_STATE`
- `src/App.tsx` — updated to import types/constants as a compile-time smoke test

### Key Decisions

| Decision | Reason |
|---|---|
| String union types over enums | Enums compile to JavaScript objects with unexpected behavior; union types compile to nothing |
| `interface` for objects, `type` for unions | Conventional TypeScript style; makes intent clear |
| `as const` on TIMING | Prevents accidental mutation of timing values at runtime |
| Deriving `BUTTON_COLORS` from `BUTTON_CONFIGS` | Single source of truth — adding a 5th button requires editing only `BUTTON_CONFIGS` |
| `INITIAL_GAME_STATE` as a constant | Resetting the game is always one line: `setState(INITIAL_GAME_STATE)` |

### TypeScript Check Result

`npx tsc --noEmit` — zero errors. All types resolve correctly.

### Lessons Learned

- Types and values are different things in TypeScript. Types are erased; values stay.
- A state machine (`GamePhase`) forces you to think about every possible situation the game can be in before writing any logic.
- Naming constants (TIMING.BUTTON_LIT_MS) is always better than magic numbers (600).

---

## Phase 3 — Game Board UI

**Date:** 2026-06-21

### What Was Built

- `src/index.css` — added styles for all components (app-shell, game-board, score-display, button-grid, game-button, status-message, start-button)
- `src/components/GameButton/GameButton.tsx` — one colored game button; lit/disabled states driven by props
- `src/components/ScoreDisplay/ScoreDisplay.tsx` — row of three stat chips (Round, Score, Best)
- `src/components/StatusMessage/StatusMessage.tsx` — maps GamePhase to a human-readable string
- `src/components/GameBoard/GameBoard.tsx` — container that assembles all three components
- `src/App.tsx` — replaced placeholder with GameBoard, passing INITIAL_GAME_STATE and stub handlers

### Key Decisions

| Decision | Reason |
|---|---|
| Inline styles for button color/glow | Per-button values come from data (BUTTON_CONFIGS); can't be encoded in static CSS classes |
| CSS classes for button layout/transitions | These are the same for every button; static CSS is the right tool |
| `BUTTON_CONFIGS.map()` to render buttons | Adding a 5th button requires only one line in constants — no JSX changes |
| `Chip` as a private helper inside ScoreDisplay | Only used in one place; exporting it would pollute the component namespace |
| `PHASE_MESSAGES` as `Record<GamePhase, string>` | TypeScript errors if a new phase is added and a message is not provided |
| Conditional rendering for Start button | `{phase === 'idle' && <button>}` — JSX idiom for "only show when condition is true" |
| "Step X of Y" progress line during input phase | Gives kids feedback on how far through the pattern they are |

### Verification

- TypeScript: `npx tsc --noEmit` — zero errors
- Browser: Playwright screenshot confirmed all elements rendered correctly
- Click handlers: Start and button clicks both fire correct console logs
- Disabled buttons: confirmed `disabled` attribute blocks real clicks (force override in test)

### Lessons Learned

- Components should own display, not decisions. GameButton does not decide when it's lit — it receives `isActive` as a prop.
- Inline styles and CSS classes are not in conflict. Use each for what it's good at.
- A `Record<K, V>` type is a map with guaranteed keys — TypeScript will catch a missing entry.

---

## Phase 4 — Game Logic Hook

**Date:** 2026-06-21

### What Was Built

- `src/hooks/useGameLogic.ts` — custom hook containing all game state and logic
- `src/App.tsx` — replaced stub handlers with the real hook; App is now ~15 lines

### Key Decisions

| Decision | Reason |
|---|---|
| Custom hook (`useGameLogic`) | Separates logic from display; App stays simple |
| `useState` initializer function form | `loadHighScore()` runs only once on mount, not every render |
| Two separate `useEffect`s | One for animation, one for game-over pause — single responsibility each |
| `setGameState(prev => ...)` inside timeouts | Reads fresh state at execution time, not stale closure value |
| `[gameState.phase, gameState.pattern]` deps | Re-runs on phase or pattern change only; not on every render |
| `return () => clearTimeout(timeoutId)` cleanup | Prevents animation from running after phase changes or component unmounts |
| Spread `[...prev.pattern, randomColor()]` | Creates a new array — never mutates existing state (React immutability principle) |
| `Math.max(score, highScore)` before saving | Ensures high score never decreases |

### Verification

- TypeScript: `npx tsc --noEmit` — zero errors
- Full game loop via Playwright: idle → showing → input → wrong click → game over → idle
- "Play Again" correctly appears after first game (round > 0)
- Score chips update correctly during and after gameplay

### Lessons Learned

- `useEffect` is how React performs work that isn't rendering (timers, localStorage, subscriptions)
- Cleanup functions prevent memory leaks and race conditions
- The `prev =>` pattern in `setGameState` is essential inside async callbacks like `setTimeout`
- A custom hook is just a function that starts with `use` — no magic involved

---

## Phase 5 — Animations and Sound

**Date:** 2026-06-21

### What Was Built

- `src/hooks/useSound.ts` — Web Audio API hook (playTone, playError, playSuccess)
- `src/hooks/useGameLogic.ts` — integrated sounds via soundRef pattern; added brief button flash on player clicks
- `src/index.css` — added `@keyframes shake` and `game-board--shake` class; added score pulse animation
- `src/components/GameBoard/GameBoard.tsx` — applies shake class when phase === 'result'

### Key Decisions

| Decision | Reason |
|---|---|
| Web Audio API over audio files | No files to host, no network requests, browser-native, educational |
| Lazy AudioContext creation | Browsers require user interaction before audio; lazy init satisfies this |
| soundRef pattern in useEffect | Avoids adding sound functions to animation effect deps (would restart animation) |
| C major pentatonic notes per button | Four notes that always harmonize — pattern sounds musical regardless of sequence |
| Sawtooth wave for error sound | Harsher timbre than sine — intuitively signals "wrong" |
| AudioContext scheduling for arpeggio | More precise than setTimeout for multi-note sequences |
| Shake on 'result' phase via CSS class | Pure CSS animation; no JS timers needed; restarts automatically on each wrong answer |
| 200ms flash delay before entering result | Gives the wrong-button glow time to be seen before board shakes |

### Verification

- TypeScript: zero errors
- Playwright: shake class applied/removed correctly across full game loop
- Board class confirmed: `game-board` (normal), `game-board game-board--shake` (result), `game-board` (idle)
- No browser console errors

---

## Phase 6 — Polish and Accessibility

**Date:** 2026-06-21

### What Was Built

- `src/hooks/useKeyboard.ts` — keyboard support (1–4 for buttons, Space/Enter to start)
- `src/components/StatusMessage/StatusMessage.tsx` — personalised game-over messages, `aria-live`, `role="status"`
- `src/App.tsx` — wired `useKeyboard`; added `aria-label` to game title
- `src/components/GameBoard/GameBoard.tsx` — passes score/round to StatusMessage; keyboard hint; `role="group"` on button grid
- `src/index.css` — `status-message--result` style; keyboard hint; responsive breakpoint at 400px; `prefers-reduced-motion` block

### Key Decisions

| Decision | Reason |
|---|---|
| Ref pattern in useKeyboard | Single listener, always reads fresh phase/callbacks without re-registration |
| `aria-live="polite"` not "assertive" | Polite waits for screen reader to finish; assertive interrupts — too aggressive for a game |
| `getMessage()` as standalone function | Logic separated from rendering; easy to read and test independently |
| Personalised idle message (score-aware) | Kids need feedback that acknowledges their effort — "Oops! No points" vs "Nice! You scored 3" |
| Keyboard hint hidden on touch via `(hover: hover)` | Keyboard hint is irrelevant on touch-only devices; CSS media query is cleaner than JS UA detection |
| `prefers-reduced-motion: reduce` in CSS | Respects OS-level user preference; no JS needed; game fully playable without animations |

### Verification

- TypeScript: zero errors
- Playwright confirmed: Space starts game, key 1 triggers wrong input, "Oops! No points" shown on return to idle
- ARIA: `aria-live="polite"` and `role="status"` confirmed on `.status-message`
- Keyboard hint rendered correctly during input phase
- Second Space correctly restarts game from idle
- Zero browser errors throughout

---

## Phase 7 — Visual Polish, Game Modes, and Bug Fix

**Date:** 2026-06-21

### What Was Built

**A — Visual Polish**
- `game-board--watching` CSS class: subtle accent glow applied during `showing` phase so players know "pay attention now"
- `@keyframes chip-pop` animation + key prop trick in `ScoreDisplay`: Round/Score/Best chips play a pop animation whenever their value changes
- `StatusMessage`: `showing` phase now displays `"Round N — Watch carefully..."` with accent color

**C — Game Modes (Easy / Normal / Hard)**
- `src/types/game.ts` — added `Difficulty` type (`'easy' | 'normal' | 'hard'`) and `difficulty` field to `GameState`
- `src/constants/game.ts` — added `DIFFICULTY_CONFIGS` record with per-difficulty `litMs`/`gapMs`, plus `getTimingForRound()` function
- `src/hooks/useGameLogic.ts` — per-difficulty localStorage keys, `setDifficulty()` action, animation reads timing from `getTimingForRound()`
- `src/components/DifficultySelector/DifficultySelector.tsx` — new component; 3 buttons rendered from `Object.entries(DIFFICULTY_CONFIGS)`
- `src/components/GameBoard/GameBoard.tsx` — shows `DifficultySelector` during `idle` phase

**D — Bug Fix (stale closure in success handler)**
- `src/hooks/useGameLogic.ts` — `newScore` and `newHighScore` now computed as local variables before `setGameState`, so `saveHighScore` receives the correct value instead of the stale closure value

### Key Decisions

| Decision | Reason |
|---|---|
| `DIFFICULTY_CONFIGS` as `Record<Difficulty, ...>` | TypeScript errors if a new difficulty is added without providing config |
| `getTimingForRound(difficulty, patternLength)` | Auto-speeds up every 3 rounds without changing the effect's dependency array |
| Per-difficulty localStorage keys | Easy high score should not compete with Hard; separate keys give each mode its own best score |
| `setDifficulty()` action loads matching high score | Switching difficulty live should show the best score for that mode immediately |
| Key prop trick for chip-pop | React remounts the span when key changes → CSS animation fires on mount → automatic restart |
| Board glow via CSS class, not JS timer | Pure CSS; applies/removes automatically when React re-renders with new phase |

### Verification

- TypeScript: `npx tsc --noEmit` — zero errors
- Playwright: full game loop verified; difficulty selector renders 3 buttons; per-difficulty high scores persist; game-over message shown after wrong input; board glow confirmed during `showing` phase
- Bug fix confirmed: `saveHighScore` called with correct computed value, not stale closure

### Lessons Learned

- Stale closures in React are not hypothetical — the D bug was a real defect where `gameState.score` inside a callback had the pre-update value, so `saveHighScore` always stored 0
- The functional update pattern (`setGameState(prev => ...)`) is the right fix when reading state inside a callback. Alternatively: compute needed values as local constants before the `setGameState` call
- The key prop trick is a deliberate abuse of React's reconciliation algorithm, but it is an accepted and documented pattern for restarting CSS animations
- `Object.entries()` returns `[key, value]` pairs and is the idiomatic way to iterate a typed `Record<K, V>` in TypeScript
