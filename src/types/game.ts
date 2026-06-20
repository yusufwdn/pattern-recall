/*
  game.ts — The complete data vocabulary of Pattern Recall.

  Every piece of data the game can hold or pass around is described here.
  Types are blueprints: they have no runtime cost and produce no JavaScript output.
  Think of this file as the "dictionary" — all other files speak this language.
*/

// ─── Button Identity ──────────────────────────────────────────────────────────

/*
  ButtonColor identifies which of the 4 buttons we are talking about.

  We use a string union rather than numbers (0, 1, 2, 3) because:
  - 'red' is self-explanatory when reading code or debugging
  - 2 tells you nothing without looking up a mapping table
*/
export type ButtonColor = 'red' | 'blue' | 'green' | 'yellow'

// ─── Game Phase ───────────────────────────────────────────────────────────────

/*
  GamePhase describes what the game is currently doing.
  The game is always in exactly one phase — never two at once.

  State machine:
    idle → showing → input → showing (next round)
                           → idle (wrong answer, game over)
*/
export type GamePhase =
  | 'idle'      // waiting for the player to press Start
  | 'showing'   // playing back the pattern — player cannot click
  | 'input'     // player is repeating the pattern — game is listening
  | 'result'    // brief pause to show correct/wrong feedback before next action

// ─── Difficulty ───────────────────────────────────────────────────────────────

/*
  Difficulty controls the speed of pattern playback.
  Easy is forgiving for young kids; Hard is fast and challenging.
  The difficulty also scales automatically within a session — every 3 rounds
  the animation speeds up slightly, regardless of which mode was chosen.
*/
export type Difficulty = 'easy' | 'normal' | 'hard'

// ─── Full Game State ──────────────────────────────────────────────────────────

/*
  GameState is the complete snapshot of the game at any single moment in time.

  If you saved this object and loaded it back, you could resume the game
  exactly where it left off. This is a useful mental model for understanding
  what belongs in state: only things that are necessary to reconstruct the game.
*/
export interface GameState {
  // What the game is currently doing
  phase: GamePhase

  // The full sequence of buttons for this run.
  // Starts empty. Grows by one random button each round.
  // Example after round 3: ['red', 'blue', 'red']
  pattern: ButtonColor[]

  // How many buttons of the pattern the player has correctly entered so far.
  // Resets to 0 at the start of each new round.
  playerIndex: number

  // The current round number (1-indexed: first round is round 1).
  round: number

  // The player's score for the current game session.
  // Increases by 1 for each fully completed round.
  score: number

  // The highest score ever achieved (loaded from localStorage on startup).
  highScore: number

  // Which button is currently lit during pattern playback.
  // null when no button is lit (between flashes or not in showing phase).
  activeButton: ButtonColor | null

  // The selected difficulty for this game session.
  // Preserved across games so the player doesn't have to re-select.
  difficulty: Difficulty
}

// ─── Button Display Configuration ────────────────────────────────────────────

/*
  ButtonConfig holds everything needed to render a single game button.
  This is not state — it never changes. It is a fixed description of
  each button's visual identity, defined once in constants/game.ts.
*/
export interface ButtonConfig {
  // The button's identity — matches ButtonColor
  color: ButtonColor

  // The human-readable label shown to accessibility tools and very young players
  label: string

  // The CSS custom property name for the button's base color.
  // Example: '--color-red' → used as background: var(--color-red)
  cssVar: string

  // The CSS custom property name for the button's glow effect when lit.
  // Example: '--glow-red' → used as box-shadow: var(--glow-red)
  glowVar: string
}
