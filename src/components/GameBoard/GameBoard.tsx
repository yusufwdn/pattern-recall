/*
  GameBoard.tsx — The main container that assembles the full game UI.

  This is the "director" component. It does not contain logic — it
  receives everything it needs as props and delegates display to the
  smaller components below it.

  Think of it like a stage manager: it knows where every actor stands
  and when they appear, but it doesn't write the script.
*/

import type { ButtonColor, GameState } from '../../types/game'
import { BUTTON_CONFIGS } from '../../constants/game'
import GameButton from '../GameButton/GameButton'
import ScoreDisplay from '../ScoreDisplay/ScoreDisplay'
import StatusMessage from '../StatusMessage/StatusMessage'

interface GameBoardProps {
  // The full game state — everything we need to drive the UI
  gameState: GameState

  // Called when the player clicks one of the four colored buttons
  onButtonClick: (color: ButtonColor) => void

  // Called when the player clicks the Start button
  onStart: () => void
}

function GameBoard({ gameState, onButtonClick, onStart }: GameBoardProps) {
  const { phase, pattern, activeButton, round, score, highScore } = gameState

  /*
    Buttons are disabled (unclickable) during 'showing' and 'result' phases.
    During 'showing', the game is playing the pattern — player must watch.
    During 'result', we are briefly pausing before the next action.
    Only during 'input' should the player be able to click.
  */
  const buttonsDisabled = phase === 'showing' || phase === 'result'

  /*
    The board shakes during the 'result' phase (wrong answer).
    We add the shake class only when phase === 'result'.

    CSS animations restart every time the class is added, so this works
    correctly on each new wrong answer even in the same session.
  */
  const boardClassName = [
    'game-board',
    phase === 'result' ? 'game-board--shake' : '',
  ].join(' ').trim()

  return (
    <div className={boardClassName}>

      <ScoreDisplay
        round={round}
        score={score}
        highScore={highScore}
      />

      <div className="button-grid">
        {/*
          We map over BUTTON_CONFIGS (defined in constants/game.ts) to render
          each button. This means adding a 5th button requires only adding one
          entry to BUTTON_CONFIGS — this JSX never needs to change.

          Each button receives:
          - config: its identity (color, label, CSS var names)
          - isActive: true only when this specific button is the lit one
          - isDisabled: true when the player cannot click anything
          - onClick: a function that reports this button's color to the parent
        */}
        {BUTTON_CONFIGS.map((config) => (
          <GameButton
            key={config.color}
            config={config}
            isActive={activeButton === config.color}
            isDisabled={buttonsDisabled}
            onClick={() => onButtonClick(config.color)}
          />
        ))}
      </div>

      <StatusMessage phase={phase} />

      {/*
        The Start button only appears during the idle phase.
        In all other phases the game is running and there is nothing to start.

        This is conditional rendering: {condition && <Element />}
        If the condition is false, React renders nothing.
      */}
      {phase === 'idle' && (
        <button className="start-button" onClick={onStart}>
          {/*
            Show "Play Again" after at least one round has been played
            (round > 0 means the player has been through the game at least once).
            Otherwise show "Start Game".
          */}
          {round > 0 ? 'Play Again' : 'Start Game'}
        </button>
      )}

      {/*
        Show how many steps are in the current pattern.
        Only visible during 'input' — gives kids a sense of progress.
        e.g. "Step 2 of 4"
      */}
      {phase === 'input' && (
        <p className="status-message" style={{ fontSize: 'var(--font-size-sm)', marginTop: '-16px' }}>
          Step {gameState.playerIndex + 1} of {pattern.length}
        </p>
      )}

    </div>
  )
}

export default GameBoard
