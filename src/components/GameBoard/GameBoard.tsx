/*
  GameBoard.tsx — The main container.

  Phase 7: DifficultySelector shown during idle phase.
  Board gets a subtle glow class during 'showing' phase (visual polish).
*/

import type { ButtonColor, Difficulty, GameState } from '../../types/game'
import { BUTTON_CONFIGS } from '../../constants/game'
import GameButton from '../GameButton/GameButton'
import ScoreDisplay from '../ScoreDisplay/ScoreDisplay'
import StatusMessage from '../StatusMessage/StatusMessage'
import DifficultySelector from '../DifficultySelector/DifficultySelector'

interface GameBoardProps {
  gameState: GameState
  onButtonClick: (color: ButtonColor) => void
  onStart: () => void
  onDifficultyChange: (difficulty: Difficulty) => void
}

function GameBoard({ gameState, onButtonClick, onStart, onDifficultyChange }: GameBoardProps) {
  const { phase, pattern, activeButton, round, score, highScore, difficulty } = gameState

  const buttonsDisabled = phase === 'showing' || phase === 'result'

  const boardClassName = [
    'game-board',
    phase === 'result'  ? 'game-board--shake'   : '',
    phase === 'showing' ? 'game-board--watching' : '',
  ].join(' ').trim()

  return (
    <div className={boardClassName}>

      <ScoreDisplay round={round} score={score} highScore={highScore} />

      <div className="button-grid" aria-label="Game buttons" role="group">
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

      <StatusMessage phase={phase} score={score} round={round} />

      {/*
        This wrapper always occupies the same height regardless of which phase
        we are in. Without it, the card shrinks/grows as content appears and
        disappears, causing the button grid to visibly shift position between
        showing → input → idle. The min-height is sized to the tallest state
        (idle: difficulty selector + start button).
      */}
      <div className="game-board__actions">

        {phase === 'idle' && (
          <>
            {/*
              DifficultySelector only appears before starting.
              Once the game is running, difficulty is locked for that session.
            */}
            <DifficultySelector
              selected={difficulty}
              onChange={onDifficultyChange}
            />

            <button className="start-button" onClick={onStart}>
              {round > 0 ? 'Play Again' : 'Start Game'}
            </button>
          </>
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
            <p className="keyboard-hint">Press 1 · 2 · 3 · 4 on keyboard</p>
          </>
        )}

      </div>

    </div>
  )
}

export default GameBoard
