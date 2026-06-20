/*
  StatusMessage.tsx — The instructional text below the button grid.

  Phase 6 additions:
  - score + round props so we can show meaningful game-over feedback
  - aria-live="polite": screen readers announce the message when it changes
  - role="status": semantic HTML telling assistive tech this is a status region
*/

import type { GamePhase } from '../../types/game'

interface StatusMessageProps {
  phase: GamePhase
  // Used to show score-aware messaging after a game ends
  score: number
  round: number
}

/*
  getMessage returns the right string for the current game situation.
  Extracted as a plain function (not inline JSX) so the logic is easy to read
  and test independently from the component's rendering.
*/
function getMessage(phase: GamePhase, score: number, round: number): string {
  // Idle after a game has been played — give personalised feedback
  if (phase === 'idle' && round > 0) {
    if (score === 0) return 'Oops! No points this time. Try again!'
    if (score === 1) return 'You scored 1 point! Can you do better?'
    return `Nice! You scored ${score} points!`
  }

  // Default messages for each phase
  const defaults: Record<GamePhase, string> = {
    idle:    'Press Start to Play!',
    showing: 'Watch carefully...',
    input:   'Your turn! Repeat the pattern.',
    result:  'Oops! Wrong one!',
  }
  return defaults[phase]
}

function StatusMessage({ phase, score, round }: StatusMessageProps) {
  const message = getMessage(phase, score, round)

  /*
    className changes based on phase to visually highlight the player's turn.
    The 'input' modifier makes the text brighter white so kids notice it's their go.
  */
  const className = [
    'status-message',
    phase === 'input'  ? 'status-message--input'  : '',
    phase === 'result' ? 'status-message--result' : '',
  ].join(' ').trim()

  return (
    /*
      aria-live="polite": when the text changes, screen readers finish
      speaking their current sentence, then announce the new message.
      "assertive" would interrupt immediately — too aggressive for a game.

      role="status": the semantic role for "this region gives status updates".
      Together these two attributes ensure screen reader users hear every
      phase transition without needing to navigate to this element manually.
    */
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
