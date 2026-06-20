/*
  StatusMessage.tsx — The instructional text below the button grid.

  It reads the current game phase and returns the appropriate message.
  This is the only component that knows about GamePhase directly — it
  translates a technical value ('input') into a human-readable string
  ("Your turn! Repeat the pattern.").

  Kid-friendly language is intentional: short sentences, no jargon.
*/

import type { GamePhase } from '../../types/game'

interface StatusMessageProps {
  phase: GamePhase
}

/*
  PHASE_MESSAGES maps each GamePhase to the string the player should see.
  Defined outside the component so it is created once, not on every render.

  We use a Record type here: Record<GamePhase, string> means "an object
  that has exactly one key for every GamePhase value, each mapped to a string".
  If we ever add a new GamePhase, TypeScript will error here until we add
  the corresponding message — a safety net against forgetting.
*/
const PHASE_MESSAGES: Record<GamePhase, string> = {
  idle:    'Press Start to Play!',
  showing: 'Watch carefully...',
  input:   'Your turn! Repeat the pattern.',
  result:  'Get ready...',
}

function StatusMessage({ phase }: StatusMessageProps) {
  /*
    The 'input' phase gets a highlighted style so the text turns bright
    white — a visual cue that it is now the player's turn.
  */
  const className = [
    'status-message',
    phase === 'input' ? 'status-message--input' : '',
  ].join(' ').trim()

  return (
    <p className={className}>
      {PHASE_MESSAGES[phase]}
    </p>
  )
}

export default StatusMessage
