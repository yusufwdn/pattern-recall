/*
  GameBoard.tsx — The main container that assembles the full game UI.

  Phase 6 changes:
  - Passes score + round to StatusMessage for game-over feedback
  - Shows keyboard shortcut hint during input phase
  - aria-label on the button grid for screen reader context
*/

import type { ButtonColor, GameState } from '../../types/game'
import { BUTTON_CONFIGS } from '../../constants/game'
import GameButton from '../GameButton/GameButton'
import ScoreDisplay from '../ScoreDisplay/ScoreDisplay'
import StatusMessage from '../StatusMessage/StatusMessage'

interface GameBoardProps {
  gameState: GameState
  onButtonClick: (color: ButtonColor) => void
  onStart: () => void
}

function GameBoard({ gameState, onButtonClick, onStart }: GameBoardProps) {
  const { phase, pattern, activeButton, round, score, highScore } = gameState

  const buttonsDisabled = phase === 'showing' || phase === 'result'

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

      {/*
        aria-label describes what this grid is for screen readers.
        Without it, a screen reader would say "group" with no context.
      */}
      <div
        className="button-grid"
        aria-label="Game buttons"
        role="group"
      >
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

      {/*
        StatusMessage now receives score and round so it can show
        personalised feedback when returning to idle after a game.
      */}
      <StatusMessage phase={phase} score={score} round={round} />

      {phase === 'idle' && (
        <button className="start-button" onClick={onStart}>
          {round > 0 ? 'Play Again' : 'Start Game'}
        </button>
      )}

      {phase === 'input' && (
        <>
          <p
            className="status-message"
            style={{ fontSize: 'var(--font-size-sm)', marginTop: '-16px' }}
            aria-live="off"
          >
            Step {gameState.playerIndex + 1} of {pattern.length}
          </p>
          {/*
            Keyboard hint — only on desktop where keyboard is available.
            We detect desktop via a CSS media query (hover: hover means a
            mouse is present). On touch-only devices this line is hidden.
          */}
          <p className="keyboard-hint">Press 1 · 2 · 3 · 4 on keyboard</p>
        </>
      )}

    </div>
  )
}

export default GameBoard
