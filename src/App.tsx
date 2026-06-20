/*
  App.tsx is the root component of our application.
  Think of it as the outermost container — everything else lives inside it.

  Phase 2: We import our types and constants here as a smoke test — if TypeScript
  finds any errors in those files, it will report them here immediately.
  The imports will be used properly when we build the game hook in Phase 4.
*/
import { BUTTON_CONFIGS, INITIAL_GAME_STATE } from './constants/game'
import type { GamePhase } from './types/game'

// Temporary display so we can see the constants are loading correctly.
// This entire block is replaced in Phase 3 with the real game UI.
function App() {
  // Reading phase from INITIAL_GAME_STATE confirms the type is wired up.
  const phase: GamePhase = INITIAL_GAME_STATE.phase

  return (
    <div className="app-shell">
      <h1 className="game-title">Pattern Recall</h1>
      <p className="setup-message">Phase: {phase}</p>
      <p className="setup-message">
        Buttons: {BUTTON_CONFIGS.map(b => b.label).join(', ')}
      </p>
    </div>
  )
}

export default App
