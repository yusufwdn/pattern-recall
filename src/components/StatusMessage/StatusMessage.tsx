/*
  StatusMessage.tsx — The instructional text below the button grid.

  Phase 7: 'showing' message now includes the round number so players
  always know which round they're watching.
*/

import type { GamePhase } from '../../types/game'

interface StatusMessageProps {
  phase: GamePhase
  score: number
  round: number
}

function getMessage(phase: GamePhase, score: number, round: number): string {
  if (phase === 'idle' && round > 0) {
    if (score === 0) return 'Oops! No points this time. Try again!'
    if (score === 1) return 'You scored 1 point! Can you do better?'
    return `Nice! You scored ${score} points!`
  }

  switch (phase) {
    case 'idle':    return 'Press Start to Play!'
    case 'showing': return `Round ${round} — Watch carefully...`
    case 'input':   return 'Your turn! Repeat the pattern.'
    case 'result':  return 'Oops! Wrong one!'
  }
}

function StatusMessage({ phase, score, round }: StatusMessageProps) {
  const message = getMessage(phase, score, round)

  const className = [
    'status-message',
    phase === 'input'  ? 'status-message--input'  : '',
    phase === 'result' ? 'status-message--result' : '',
    phase === 'showing' ? 'status-message--showing' : '',
  ].join(' ').trim()

  return (
    <p
      className={className}
      aria-live="polite"
      role="status"
    >
      {message}
    </p>
  )
}

export default StatusMessage
