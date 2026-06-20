/*
  useGameLogic.ts — The brain of the game.

  Phase 5 additions:
  - Sound effects via useSound (tones during playback, error buzzer, success arpeggio)
  - Brief visual flash when player clicks a button (correct or wrong)
  - Sound ref pattern to use audio inside useEffect without stale closures
*/

import { useState, useEffect, useRef } from 'react'
import type { GameState, ButtonColor } from '../types/game'
import { INITIAL_GAME_STATE, BUTTON_COLORS, TIMING } from '../constants/game'
import useSound from './useSound'

// ─── localStorage helpers ─────────────────────────────────────────────────────

const HIGH_SCORE_KEY = 'pattern-recall-high-score'

function loadHighScore(): number {
  const stored = localStorage.getItem(HIGH_SCORE_KEY)
  return stored ? parseInt(stored, 10) : 0
}

function saveHighScore(score: number): void {
  localStorage.setItem(HIGH_SCORE_KEY, score.toString())
}

// ─── Pure helper ──────────────────────────────────────────────────────────────

function randomColor(): ButtonColor {
  return BUTTON_COLORS[Math.floor(Math.random() * BUTTON_COLORS.length)]
}

// ─── The hook ─────────────────────────────────────────────────────────────────

function useGameLogic() {
  const [gameState, setGameState] = useState<GameState>(() => ({
    ...INITIAL_GAME_STATE,
    highScore: loadHighScore(),
  }))

  const { playTone, playError, playSuccess } = useSound()

  /*
    Sound ref pattern — the "safe way to call a function inside useEffect".

    The problem: sound functions are recreated on every render.
    Adding them to useEffect's dependency array would restart the animation
    every render. Leaving them out would make ESLint warn about missing deps.

    The solution: store the latest versions in a ref and update it every render.
    Inside the animation useEffect, we call soundRef.current.playTone() instead
    of playTone() directly. Refs don't trigger re-renders, so the effect stays stable.
    But soundRef.current always holds the most up-to-date function.
  */
  const soundRef = useRef({ playTone, playError, playSuccess })
  soundRef.current = { playTone, playError, playSuccess }

  // ─── Action: start a new game ───────────────────────────────────────────────

  function startGame() {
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
    if (gameState.phase !== 'input') return

    const expected = gameState.pattern[gameState.playerIndex]

    /*
      Flash the button immediately on click — gives tactile-feeling feedback.
      We set activeButton to the clicked color, then clear it after 200ms.
      This works for both correct and wrong clicks.
    */
    setGameState(prev => ({ ...prev, activeButton: color }))

    if (color !== expected) {
      // ── Wrong click ──────────────────────────────────────────────────────────
      soundRef.current.playError()

      const newHighScore = Math.max(gameState.score, gameState.highScore)
      saveHighScore(newHighScore)

      // Brief delay for the button flash to be visible before entering result
      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          phase: 'result',
          activeButton: null,
          highScore: newHighScore,
        }))
      }, 200)
      return
    }

    // ── Correct click ──────────────────────────────────────────────────────────
    // Play the tone for the clicked button (shorter duration than playback tone)
    soundRef.current.playTone(color, 0.2)

    const nextIndex = gameState.playerIndex + 1

    if (nextIndex < gameState.pattern.length) {
      // More buttons left in this round — advance index, clear flash after 200ms
      setGameState(prev => ({ ...prev, playerIndex: nextIndex }))
      setTimeout(() => {
        setGameState(prev => ({ ...prev, activeButton: null }))
      }, 200)

    } else {
      // Pattern complete — play success sound and advance to next round
      soundRef.current.playSuccess()

      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          score: prev.score + 1,
          highScore: Math.max(prev.score + 1, prev.highScore),
          round: prev.round + 1,
          pattern: [...prev.pattern, randomColor()],
          playerIndex: 0,
          activeButton: null,
          phase: 'showing',
        }))
        // Save new high score after computing it
        saveHighScore(Math.max(gameState.score + 1, gameState.highScore))
      }, 300)
    }
  }

  // ─── Effect: pattern playback animation ────────────────────────────────────

  useEffect(() => {
    if (gameState.phase !== 'showing') return

    const { pattern } = gameState
    let step = 0
    let timeoutId: ReturnType<typeof setTimeout>

    function showNext() {
      if (step >= pattern.length) {
        timeoutId = setTimeout(() => {
          setGameState(prev => ({ ...prev, phase: 'input', activeButton: null }))
        }, TIMING.PRE_INPUT_DELAY_MS)
        return
      }

      const color = pattern[step]
      // Light up the button and play its tone simultaneously
      setGameState(prev => ({ ...prev, activeButton: color }))
      soundRef.current.playTone(color)

      timeoutId = setTimeout(() => {
        setGameState(prev => ({ ...prev, activeButton: null }))
        step++
        timeoutId = setTimeout(showNext, TIMING.BUTTON_GAP_MS)
      }, TIMING.BUTTON_LIT_MS)
    }

    timeoutId = setTimeout(showNext, 500)

    return () => clearTimeout(timeoutId)
  }, [gameState.phase, gameState.pattern]) // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Effect: game-over pause ────────────────────────────────────────────────

  useEffect(() => {
    if (gameState.phase !== 'result') return

    const timeoutId = setTimeout(() => {
      setGameState(prev => ({ ...prev, phase: 'idle' }))
    }, TIMING.GAME_OVER_DELAY_MS)

    return () => clearTimeout(timeoutId)
  }, [gameState.phase])

  return { gameState, startGame, handleButtonClick }
}

export default useGameLogic
