/*
  App.tsx — The root of the application.

  App's only job is to call useGameLogic() and pass the results to GameBoard.
  It contains no game logic itself — that lives entirely in the hook.

  This is the payoff of the hook pattern: App is now 15 lines of real code.
  All complexity is hidden behind a single function call.
*/

import useGameLogic from './hooks/useGameLogic'
import GameBoard from './components/GameBoard/GameBoard'

function App() {
  /*
    useGameLogic returns everything we need to run the game:
    - gameState: the current snapshot (phase, pattern, score, etc.)
    - startGame: call when player clicks Start
    - handleButtonClick: call when player clicks a colored button

    When state inside the hook changes, React re-renders App automatically,
    which re-renders GameBoard with the new values.
  */
  const { gameState, startGame, handleButtonClick } = useGameLogic()

  return (
    <div className="app-shell">
      <h1 className="game-title">Pattern Recall</h1>
      <GameBoard
        gameState={gameState}
        onStart={startGame}
        onButtonClick={handleButtonClick}
      />
    </div>
  )
}

export default App
