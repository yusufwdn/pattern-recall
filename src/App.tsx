/*
  App.tsx — The root of the application.

  In Phase 3, App passes a static copy of INITIAL_GAME_STATE to GameBoard
  so we can see the full UI without any game logic running yet.

  In Phase 4, this static state will be replaced by the live state
  returned from the useGameLogic hook, and the placeholder handlers
  below will be replaced by real game actions.
*/

import { INITIAL_GAME_STATE } from './constants/game'
import type { ButtonColor } from './types/game'
import GameBoard from './components/GameBoard/GameBoard'

function App() {
  /*
    Placeholder handlers — these do nothing yet.
    They exist so GameBoard has valid function props to receive.
    Phase 4 replaces these with real logic from useGameLogic.
  */
  function handleStart() {
    console.log('Start clicked — game logic coming in Phase 4')
  }

  function handleButtonClick(color: ButtonColor) {
    console.log(`Button clicked: ${color} — game logic coming in Phase 4`)
  }

  return (
    <div className="app-shell">
      <h1 className="game-title">Pattern Recall</h1>
      <GameBoard
        gameState={INITIAL_GAME_STATE}
        onStart={handleStart}
        onButtonClick={handleButtonClick}
      />
    </div>
  )
}

export default App
