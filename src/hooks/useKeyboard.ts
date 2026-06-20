/*
  useKeyboard.ts — Maps keyboard keys to game actions.

  Keyboard support makes the game usable without a mouse or touchscreen,
  which is important for accessibility and also just convenient on desktop.

  Key bindings:
    1 → Red button      (top-left)
    2 → Blue button     (top-right)
    3 → Green button    (bottom-left)
    4 → Yellow button   (bottom-right)
    Space / Enter → Start game (during idle phase)

  The numbers match the visual layout order (left-to-right, top-to-bottom),
  which is the most intuitive mapping for a 2×2 grid.
*/

import { useEffect, useRef } from 'react'
import type { ButtonColor, GamePhase } from '../types/game'

const KEY_TO_COLOR: Record<string, ButtonColor> = {
  '1': 'red',
  '2': 'blue',
  '3': 'green',
  '4': 'yellow',
}

function useKeyboard(
  phase: GamePhase,
  onStart: () => void,
  onButtonClick: (color: ButtonColor) => void,
) {
  /*
    Ref pattern: we store the latest values in refs so the event listener
    — registered once on mount — always reads fresh data without needing
    to be re-registered.

    Why three separate refs instead of one?
    Each ref tracks a different concern:
    - phaseRef: changes when the game phase changes
    - onStartRef / onButtonClickRef: change when the parent re-renders
    All three update every render, keeping the single handler in sync.
  */
  const phaseRef          = useRef(phase)
  const onStartRef        = useRef(onStart)
  const onButtonClickRef  = useRef(onButtonClick)

  // Update refs every render so the handler always has the latest values
  phaseRef.current         = phase
  onStartRef.current       = onStart
  onButtonClickRef.current = onButtonClick

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      /*
        If the user is typing inside a text input or textarea, do not
        intercept the keypress — they are typing, not playing.
      */
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) return

      const currentPhase = phaseRef.current

      // Space or Enter starts the game when idle
      if ((e.key === ' ' || e.key === 'Enter') && currentPhase === 'idle') {
        e.preventDefault() // prevents page scrolling on Space
        onStartRef.current()
        return
      }

      // Number keys 1–4 activate the corresponding button during input phase
      const color = KEY_TO_COLOR[e.key]
      if (color && currentPhase === 'input') {
        onButtonClickRef.current(color)
      }
    }

    /*
      Register once on mount. The refs keep it fresh.
      The cleanup removes the listener when the component that called
      this hook unmounts (in our case, when the app closes).
    */
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

export default useKeyboard
