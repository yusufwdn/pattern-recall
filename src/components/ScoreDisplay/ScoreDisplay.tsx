/*
  ScoreDisplay.tsx — Row of stat chips (Round / Score / Best).

  Phase 7: The `key` prop trick — when `round` changes, React unmounts and
  remounts the Round chip's value span, which restarts its CSS animation.
  This gives visual feedback that the round counter just increased.

  Same trick applied to `score` and `highScore` chips.
*/

interface ScoreDisplayProps {
  round: number
  score: number
  highScore: number
}

function ScoreDisplay({ round, score, highScore }: ScoreDisplayProps) {
  return (
    <div className="score-display">
      <Chip label="Round" value={round}     animKey={round}      />
      <Chip label="Score" value={score}     animKey={score}      />
      <Chip label="Best"  value={highScore} animKey={highScore}  />
    </div>
  )
}

interface ChipProps {
  label:   string
  value:   number
  /*
    animKey: when this value changes, React remounts the value span,
    restarting the CSS animation. Using `value` itself as the key ensures
    the animation fires on every new value, not just on first render.
  */
  animKey: number
}

function Chip({ label, value, animKey }: ChipProps) {
  return (
    <div className="score-chip">
      <span className="score-chip__label">{label}</span>
      {/*
        key={animKey} is the key trick:
        When animKey changes (e.g. round goes from 2 to 3), React sees
        a different key and destroys + recreates this element.
        The CSS animation on score-chip__value triggers on mount,
        so the recreation = animation restart.
      */}
      <span className="score-chip__value" key={animKey}>
        {value}
      </span>
    </div>
  )
}

export default ScoreDisplay
