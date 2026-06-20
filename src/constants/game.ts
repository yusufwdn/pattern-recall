/*
  constants/game.ts — Fixed values that never change while the game runs.

  Phase 7 additions:
  - DIFFICULTY_CONFIGS: base timing per difficulty level
  - getTimingForRound(): computes dynamic timing based on difficulty + progress
  - INITIAL_GAME_STATE updated with default difficulty
*/

import type { ButtonConfig, ButtonColor, Difficulty, GameState } from '../types/game'

// ─── Button Definitions ───────────────────────────────────────────────────────

export const BUTTON_CONFIGS: ButtonConfig[] = [
  { color: 'red',    label: 'Red',    cssVar: '--color-red',    glowVar: '--glow-red'    },
  { color: 'blue',   label: 'Blue',   cssVar: '--color-blue',   glowVar: '--glow-blue'   },
  { color: 'green',  label: 'Green',  cssVar: '--color-green',  glowVar: '--glow-green'  },
  { color: 'yellow', label: 'Yellow', cssVar: '--color-yellow', glowVar: '--glow-yellow' },
]

// ─── Difficulty Configuration ─────────────────────────────────────────────────

/*
  DIFFICULTY_CONFIGS defines the base timing and display info for each mode.
  "Base" means round 1 — the timing gets faster automatically as rounds progress.
*/
export const DIFFICULTY_CONFIGS: Record<Difficulty, {
  label:       string
  emoji:       string
  description: string
  litMs:       number  // how long each button stays lit (ms)
  gapMs:       number  // silent gap between buttons (ms)
}> = {
  easy: {
    label:       'Easy',
    emoji:       '🐢',
    description: 'Slower pattern',
    litMs:       800,
    gapMs:       300,
  },
  normal: {
    label:       'Normal',
    emoji:       '🎮',
    description: 'Classic speed',
    litMs:       600,
    gapMs:       200,
  },
  hard: {
    label:       'Hard',
    emoji:       '🔥',
    description: 'Fast & tricky',
    litMs:       400,
    gapMs:       150,
  },
}

/*
  getTimingForRound returns the actual lit/gap durations for a specific
  round and difficulty, accounting for automatic speed-up.

  Speed-up rule: every 3 rounds (tier), timing decreases by 50ms (lit)
  and 25ms (gap). We clamp at a minimum so the game never becomes
  physically impossible.

  patternLength is used instead of round number because they are always
  equal (pattern grows by 1 per round), but patternLength is already
  available inside the animation useEffect.

  Examples at 'normal':
    Round  1 (length 1)  → 600ms lit / 200ms gap  (tier 0, no speedup)
    Round  4 (length 4)  → 550ms lit / 175ms gap  (tier 1)
    Round  7 (length 7)  → 500ms lit / 150ms gap  (tier 2)
    Round 10 (length 10) → 450ms lit / 125ms gap  (tier 3)
*/
export function getTimingForRound(
  difficulty: Difficulty,
  patternLength: number,
): { litMs: number; gapMs: number } {
  const base = DIFFICULTY_CONFIGS[difficulty]
  const tier = Math.floor((patternLength - 1) / 3)

  return {
    litMs: Math.max(base.litMs - tier * 50, 200),
    gapMs: Math.max(base.gapMs - tier * 25,  80),
  }
}

// ─── Fixed Timing (phase transitions, not affected by difficulty) ─────────────

export const TIMING = {
  PRE_INPUT_DELAY_MS: 400,
  GAME_OVER_DELAY_MS: 800,
} as const

// ─── All Possible Button Colors ───────────────────────────────────────────────

export const BUTTON_COLORS: ButtonColor[] = BUTTON_CONFIGS.map(b => b.color)

// ─── Initial Game State ───────────────────────────────────────────────────────

export const INITIAL_GAME_STATE: GameState = {
  phase:        'idle',
  pattern:      [],
  playerIndex:  0,
  round:        0,
  score:        0,
  highScore:    0,
  activeButton: null,
  difficulty:   'normal',
}
