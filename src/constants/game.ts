/*
  constants/game.ts — Fixed values that never change while the game runs.

  Separating constants from types and from logic makes it easy to:
  - Tune the game feel (change TIMING values without touching game logic)
  - Add a 5th button later (add one entry to BUTTON_CONFIGS, nothing else changes)
  - Read what the game is made of without wading through logic code
*/

import type { ButtonConfig, ButtonColor, GameState } from '../types/game'

// ─── Button Definitions ───────────────────────────────────────────────────────

/*
  BUTTON_CONFIGS is the single source of truth for all four game buttons.
  Order matters: it determines the visual layout (top-left, top-right, etc.)
  in the GameBoard component we will build in Phase 3.
*/
export const BUTTON_CONFIGS: ButtonConfig[] = [
  {
    color:   'red',
    label:   'Red',
    cssVar:  '--color-red',
    glowVar: '--glow-red',
  },
  {
    color:   'blue',
    label:   'Blue',
    cssVar:  '--color-blue',
    glowVar: '--glow-blue',
  },
  {
    color:   'green',
    label:   'Green',
    cssVar:  '--color-green',
    glowVar: '--glow-green',
  },
  {
    color:   'yellow',
    label:   'Yellow',
    cssVar:  '--color-yellow',
    glowVar: '--glow-yellow',
  },
]

// ─── Timing Constants ─────────────────────────────────────────────────────────

/*
  TIMING controls the rhythm of the pattern playback animation.
  All values are in milliseconds (1000ms = 1 second).

  These are deliberately named constants rather than magic numbers.
  Magic number example (bad):   setTimeout(nextStep, 600)
  Named constant example (good): setTimeout(nextStep, TIMING.BUTTON_LIT_MS)

  When you read TIMING.BUTTON_LIT_MS, you know exactly what 600 means.
  When you read 600, you have to guess.
*/
export const TIMING = {
  // How long each button stays lit during pattern playback
  BUTTON_LIT_MS: 600,

  // Silent gap between buttons — makes each flash feel distinct
  BUTTON_GAP_MS: 200,

  // Pause after the full pattern plays before handing control to the player
  PRE_INPUT_DELAY_MS: 400,

  // Brief pause after a wrong guess before returning to idle
  GAME_OVER_DELAY_MS: 800,
} as const
/*
  "as const" freezes the object — TypeScript will not allow any code to
  change TIMING.BUTTON_LIT_MS at runtime. This prevents accidental mutations.
*/

// ─── All Possible Button Colors ───────────────────────────────────────────────

/*
  BUTTON_COLORS is a plain array of all valid ButtonColor values.
  Used when generating a random next step in the pattern.

  We derive it from BUTTON_CONFIGS so there is only one place to add a new button.
  Without this derivation, you could add a button to BUTTON_CONFIGS and forget
  to add its color here — a subtle bug.
*/
export const BUTTON_COLORS: ButtonColor[] = BUTTON_CONFIGS.map(b => b.color)

// ─── Initial Game State ───────────────────────────────────────────────────────

/*
  INITIAL_GAME_STATE is the game's starting condition.
  When the player opens the app or finishes a game, state resets to this.

  We define it here rather than inline in the hook so that resetting the game
  is always: setState(INITIAL_GAME_STATE) — one line, no duplication.

  highScore starts at 0 here, but the hook will overwrite it
  with the value from localStorage when it first runs.
*/
export const INITIAL_GAME_STATE: GameState = {
  phase:       'idle',
  pattern:     [],
  playerIndex: 0,
  round:       0,
  score:       0,
  highScore:   0,
  activeButton: null,
}
