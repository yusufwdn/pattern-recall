/*
  App.tsx — The root of the application.

  Phase 6: useKeyboard added so the game can be played with keys 1–4
  and Space/Enter, in addition to mouse/touch.
*/

import useGameLogic from './hooks/useGameLogic'
import useKeyboard from './hooks/useKeyboard'
import GameBoard from './components/GameBoard/GameBoard'

function App() {
  const { gameState, startGame, handleButtonClick } = useGameLogic()

  /*
    useKeyboard listens for keyboard events globally (on window).
    It maps:  1 → red, 2 → blue, 3 → green, 4 → yellow
              Space / Enter → start game (when idle)

    We pass the current phase so the hook knows which actions are legal.
    We pass startGame and handleButtonClick as the actions to call.
  */
  useKeyboard(gameState.phase, startGame, handleButtonClick)

  return (
    <div className="app-shell">
      {/*
        aria-label gives screen readers a meaningful name for this landmark.
        Without it, a screen reader would just say "main" or nothing.
      */}
      <h1 className="game-title" aria-label="Pattern Recall — a memory game">
        Pattern Recall
      </h1>
      <GameBoard
        gameState={gameState}
        onStart={startGame}
        onButtonClick={handleButtonClick}
      />
    </div>
  )
}

export default App
