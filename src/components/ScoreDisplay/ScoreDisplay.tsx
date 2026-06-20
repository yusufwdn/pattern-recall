/*
  ScoreDisplay.tsx — The row of stat chips at the top of the game board.

  Shows three numbers: the current round, the current score, and the
  all-time best score. Each number sits in its own labeled "chip".

  This component is purely presentational — it receives numbers and
  displays them. It has no logic of its own.
*/

interface ScoreDisplayProps {
  round: number
  score: number
  highScore: number
}

function ScoreDisplay({ round, score, highScore }: ScoreDisplayProps) {
  return (
    <div className="score-display">
      <Chip label="Round" value={round} />
      <Chip label="Score" value={score} />
      <Chip label="Best"  value={highScore} />
    </div>
  )
}

/*
  Chip is a small internal helper component used only by ScoreDisplay.
  We define it in the same file because it has no use anywhere else.

  Notice it is NOT exported — it stays private to this file.
  This is intentional: small helpers that only serve one parent
  component don't need to be globally available.
*/
interface ChipProps {
  label: string
  value: number
}

function Chip({ label, value }: ChipProps) {
  return (
    <div className="score-chip">
      <span className="score-chip__label">{label}</span>
      <span className="score-chip__value">{value}</span>
    </div>
  )
}

export default ScoreDisplay
