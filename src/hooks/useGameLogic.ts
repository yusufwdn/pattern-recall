/*
  useGameLogic.ts — The brain of the game.

  This custom hook owns all game state and all game rules.
  Components (App, GameBoard, etc.) call this hook and receive:
    - gameState: the current snapshot of the game
    - startGame: call this when the player clicks Start
    - handleButtonClick: call this when the player clicks a colored button

  Keeping all logic here means components stay simple — they only
  describe what to show, never what to do.
*/

import { useState, useEffect } from 'react'
import type { GameState, ButtonColor } from '../types/game'
import { INITIAL_GAME_STATE, BUTTON_COLORS, TIMING } from '../constants/game'

// ─── localStorage helpers ─────────────────────────────────────────────────────

/*
  The high score persists between browser sessions using localStorage.
  localStorage is a simple key-value store built into every browser.
  Values must be strings, so we convert to/from numbers explicitly.
*/
const HIGH_SCORE_KEY = 'pattern-recall-high-score'

function loadHighScore(): number {
  const stored = localStorage.getItem(HIGH_SCORE_KEY)
  // parseInt converts the stored string back to a number.
  // The second argument (10) means "parse as base-10 decimal".
  return stored ? parseInt(stored, 10) : 0
}

function saveHighScore(score: number): void {
  localStorage.setItem(HIGH_SCORE_KEY, score.toString())
}

// ─── Pure helper ──────────────────────────────────────────────────────────────

/*
  Pick a random ButtonColor from the full list.
  Math.random() returns a decimal 0..1 (never exactly 1).
  Multiplying by length and flooring gives an integer 0..length-1.
*/
function randomColor(): ButtonColor {
  return BUTTON_COLORS[Math.floor(Math.random() * BUTTON_COLORS.length)]
}

// ─── The hook ─────────────────────────────────────────────────────────────────

function useGameLogic() {

  /*
    useState initializer function — the function form (() => value) runs
    only once on the first render. We use it here so loadHighScore() is
    not called on every re-render, only on mount.
  */
  const [gameState, setGameState] = useState<GameState>(() => ({
    ...INITIAL_GAME_STATE,
    highScore: loadHighScore(),
  }))

  // ─── Action: start a new game ───────────────────────────────────────────────

  function startGame() {
    /*
      Reset everything to initial values, then immediately add the first
      pattern step and switch to 'showing' phase.

      We preserve highScore from the previous state — the high score should
      survive between games. INITIAL_GAME_STATE sets highScore to 0, so we
      overwrite it with the real value from the previous state.
    */
    setGameState(prev => ({
      ...INITIAL_GAME_STATE,
      highScore: prev.highScore,
      pattern: [randomColor()],
      round: 1,
      phase: 'showing',
    }))
  }

  // ─── Action: player clicks a colored button ─────────────────────────────────

  function handleButtonClick(color: ButtonColor) {
    /*
      Guard: only process clicks during the input phase.
      This is a safety net — the buttons are already disabled in other phases,
      but a double-check in logic is good defensive programming.
    */
    if (gameState.phase !== 'input') return

    // What color was the player supposed to click at this position?
    const expected = gameState.pattern[gameState.playerIndex]

    if (color !== expected) {
      // ── Wrong click: game over ──────────────────────────────────────────────
      const newHighScore = Math.max(gameState.score, gameState.highScore)
      saveHighScore(newHighScore)

      /*
        Switch to 'result' phase immediately (shows the status message "Get ready...").
        The useEffect below watches for 'result' and schedules the transition back to 'idle'.
        We do it this way (useEffect, not setTimeout here) so the cleanup function
        can cancel the timeout if the component unmounts before it fires.
      */
      setGameState(prev => ({
        ...prev,
        phase: 'result',
        highScore: newHighScore,
      }))
      return
    }

    const nextIndex = gameState.playerIndex + 1

    if (nextIndex < gameState.pattern.length) {
      // ── Correct click, more buttons remain in this round ────────────────────
      setGameState(prev => ({ ...prev, playerIndex: nextIndex }))

    } else {
      // ── Correct click, pattern complete — advance to next round ─────────────
      const newScore = gameState.score + 1
      const newHighScore = Math.max(newScore, gameState.highScore)
      saveHighScore(newHighScore)

      /*
        Add one new random step to the pattern and switch to 'showing'.
        The spread [...prev.pattern, randomColor()] creates a NEW array —
        we never mutate the existing one. Immutability is a core React principle.
      */
      setGameState(prev => ({
        ...prev,
        score: newScore,
        highScore: newHighScore,
        round: prev.round + 1,
        pattern: [...prev.pattern, randomColor()],
        playerIndex: 0,
        activeButton: null,
        phase: 'showing',
      }))
    }
  }

  // ─── Effect: pattern playback animation ────────────────────────────────────

  /*
    useEffect runs AFTER React renders the component.
    This effect watches [gameState.phase, gameState.pattern].
    It fires whenever either of those values changes.

    When phase becomes 'showing', we run the button-lighting animation.
    When phase is anything else, we return early and do nothing.

    The animation is a chain of setTimeout calls:
      - Light up button[0]        wait BUTTON_LIT_MS
      - Turn off button[0]        wait BUTTON_GAP_MS
      - Light up button[1]        wait BUTTON_LIT_MS
      - Turn off button[1]        wait BUTTON_GAP_MS
      - ... repeat for all steps
      - After last step           wait PRE_INPUT_DELAY_MS → switch to 'input'
  */
  useEffect(() => {
    if (gameState.phase !== 'showing') return

    const { pattern } = gameState
    let step = 0

    /*
      We track the latest timeout ID so we can cancel it in the cleanup.
      Because setTimeout calls are chained (each fires the next), only one
      timeout is ever pending at a time — we only need to cancel the current one.
    */
    let timeoutId: ReturnType<typeof setTimeout>

    function showNext() {
      // All steps shown — transition to input phase
      if (step >= pattern.length) {
        timeoutId = setTimeout(() => {
          setGameState(prev => ({ ...prev, phase: 'input', activeButton: null }))
        }, TIMING.PRE_INPUT_DELAY_MS)
        return
      }

      // Light up the current button
      const color = pattern[step]
      setGameState(prev => ({ ...prev, activeButton: color }))

      // After BUTTON_LIT_MS, turn it off and schedule the next step
      timeoutId = setTimeout(() => {
        setGameState(prev => ({ ...prev, activeButton: null }))
        step++
        // Wait BUTTON_GAP_MS (silent gap) before lighting the next button
        timeoutId = setTimeout(showNext, TIMING.BUTTON_GAP_MS)
      }, TIMING.BUTTON_LIT_MS)
    }

    // Small initial delay gives the player a moment to get ready
    // before the pattern starts playing
    timeoutId = setTimeout(showNext, 500)

    /*
      Cleanup function — React calls this before re-running the effect
      and when the component unmounts. It cancels the pending timeout,
      preventing the animation from continuing after the phase changes.

      The cleanup reads `timeoutId` at the time it runs (not at creation time),
      so it always cancels the CURRENT pending timeout, not a stale one.
    */
    return () => clearTimeout(timeoutId)

  /*
    Dependency array: this effect re-runs when phase or pattern changes.
    - phase: so the effect fires when we enter 'showing'
    - pattern: so the effect re-runs with the new (longer) pattern each round
    We do NOT include all of gameState because that would re-run the
    animation on every state change (like activeButton changing), which
    would restart the animation in a loop.
  */
  }, [gameState.phase, gameState.pattern]) // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Effect: game-over pause ────────────────────────────────────────────────

  /*
    When a wrong button is clicked, the game enters 'result' phase briefly.
    After GAME_OVER_DELAY_MS, it transitions back to 'idle'.

    This is a separate effect from the animation so that each effect has
    exactly one responsibility. It is also properly cleaned up if the
    component unmounts during the pause.
  */
  useEffect(() => {
    if (gameState.phase !== 'result') return

    const timeoutId = setTimeout(() => {
      setGameState(prev => ({ ...prev, phase: 'idle' }))
    }, TIMING.GAME_OVER_DELAY_MS)

    return () => clearTimeout(timeoutId)

  }, [gameState.phase])

  // ─── Return public API ──────────────────────────────────────────────────────

  /*
    We return only what the UI needs. The internal helpers (randomColor,
    loadHighScore, etc.) are implementation details — App should not know
    about them. This is the same idea as a class having private methods.
  */
  return { gameState, startGame, handleButtonClick }
}

export default useGameLogic
