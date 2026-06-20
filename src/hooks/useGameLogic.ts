/*
  useGameLogic.ts — The brain of the game.

  Phase 7 additions:
  - Difficulty support: setDifficulty() action, separate localStorage key per difficulty
  - Dynamic timing: getTimingForRound() replaces fixed TIMING.BUTTON_LIT_MS
  - Bug fix: saveHighScore now uses locally-computed values, not stale closure
*/

import { useState, useEffect, useRef } from 'react'
import type { GameState, ButtonColor, Difficulty } from '../types/game'
import {
  INITIAL_GAME_STATE,
  BUTTON_COLORS,
  TIMING,
  getTimingForRound,
} from '../constants/game'
import useSound from './useSound'

// ─── localStorage helpers ─────────────────────────────────────────────────────

/*
  High scores are stored separately per difficulty.
  A score of 10 on Easy is not comparable to a score of 10 on Hard.
*/
function highScoreKey(difficulty: Difficulty): string {
  return `pattern-recall-high-score-${difficulty}`
}

function loadHighScore(difficulty: Difficulty): number {
  const stored = localStorage.getItem(highScoreKey(difficulty))
  return stored ? parseInt(stored, 10) : 0
}

function saveHighScore(difficulty: Difficulty, score: number): void {
  localStorage.setItem(highScoreKey(difficulty), score.toString())
}

// ─── Pure helper ──────────────────────────────────────────────────────────────

function randomColor(): ButtonColor {
  return BUTTON_COLORS[Math.floor(Math.random() * BUTTON_COLORS.length)]
}

// ─── The hook ─────────────────────────────────────────────────────────────────

function useGameLogic() {
  const [gameState, setGameState] = useState<GameState>(() => ({
    ...INITIAL_GAME_STATE,
    highScore: loadHighScore('normal'), // default difficulty is normal
  }))

  const { playTone, playError, playSuccess } = useSound()
  const soundRef = useRef({ playTone, playError, playSuccess })
  soundRef.current = { playTone, playError, playSuccess }

  // ─── Action: change difficulty (only allowed during idle phase) ────────────

  function setDifficulty(difficulty: Difficulty) {
    /*
      Load the high score for the newly selected difficulty so the
      "Best" chip immediately reflects that difficulty's record.
    */
    setGameState(prev => ({
      ...prev,
      difficulty,
      highScore: loadHighScore(difficulty),
    }))
  }

  // ─── Action: start a new game ───────────────────────────────────────────────

  function startGame() {
    setGameState(prev => ({
      ...INITIAL_GAME_STATE,
      difficulty:   prev.difficulty,
      highScore:    prev.highScore,
      pattern:      [randomColor()],
      round:        1,
      phase:        'showing',
    }))
  }

  // ─── Action: player clicks a colored button ─────────────────────────────────

  function handleButtonClick(color: ButtonColor) {
    if (gameState.phase !== 'input') return

    const expected = gameState.pattern[gameState.playerIndex]

    setGameState(prev => ({ ...prev, activeButton: color }))

    if (color !== expected) {
      // ── Wrong click ──────────────────────────────────────────────────────────
      soundRef.current.playError()

      const newHighScore = Math.max(gameState.score, gameState.highScore)
      saveHighScore(gameState.difficulty, newHighScore)

      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          phase:        'result',
          activeButton: null,
          highScore:    newHighScore,
        }))
      }, 200)
      return
    }

    // ── Correct click ──────────────────────────────────────────────────────────
    soundRef.current.playTone(color, 0.2)

    const nextIndex = gameState.playerIndex + 1

    if (nextIndex < gameState.pattern.length) {
      setGameState(prev => ({ ...prev, playerIndex: nextIndex }))
      setTimeout(() => {
        setGameState(prev => ({ ...prev, activeButton: null }))
      }, 200)

    } else {
      // Pattern complete — advance to next round
      soundRef.current.playSuccess()

      /*
        Bug fix (Phase 7): compute new values as local variables first.
        Both saveHighScore and setGameState use the same source of truth,
        eliminating the stale closure issue from the previous version.
      */
      const newScore     = gameState.score + 1
      const newHighScore = Math.max(newScore, gameState.highScore)
      saveHighScore(gameState.difficulty, newHighScore)

      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          score:        newScore,
          highScore:    newHighScore,
          round:        prev.round + 1,
          pattern:      [...prev.pattern, randomColor()],
          playerIndex:  0,
          activeButton: null,
          phase:        'showing',
        }))
      }, 300)
    }
  }

  // ─── Effect: pattern playback animation ────────────────────────────────────

  useEffect(() => {
    if (gameState.phase !== 'showing') return

    const { pattern, difficulty } = gameState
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
      setGameState(prev => ({ ...prev, activeButton: color }))
      soundRef.current.playTone(color)

      /*
        Dynamic timing: getTimingForRound computes lit/gap durations based on
        difficulty and how far through the pattern we are. The animation gets
        slightly faster every 3 rounds, making the game progressively harder
        without changing the selected difficulty mode.
      */
      const { litMs, gapMs } = getTimingForRound(difficulty, pattern.length)

      timeoutId = setTimeout(() => {
        setGameState(prev => ({ ...prev, activeButton: null }))
        step++
        timeoutId = setTimeout(showNext, gapMs)
      }, litMs)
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

  return { gameState, startGame, handleButtonClick, setDifficulty }
}

export default useGameLogic
