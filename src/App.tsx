/*
  App.tsx — Root of the application.
  Phase 7: passes setDifficulty from useGameLogic down to GameBoard.
*/

import useGameLogic from './hooks/useGameLogic'
import useKeyboard from './hooks/useKeyboard'
import GameBoard from './components/GameBoard/GameBoard'

function App() {
  const { gameState, startGame, handleButtonClick, setDifficulty } = useGameLogic()

  useKeyboard(gameState.phase, startGame, handleButtonClick)

  return (
    <div className="app-shell">
      <h1 className="game-title" aria-label="Pattern Recall — a memory game">
        Pattern Recall
      </h1>
      <GameBoard
        gameState={gameState}
        onStart={startGame}
        onButtonClick={handleButtonClick}
        onDifficultyChange={setDifficulty}
      />
    </div>
  )
}

export default App
