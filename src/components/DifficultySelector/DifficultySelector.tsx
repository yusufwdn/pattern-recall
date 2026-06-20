/*
  DifficultySelector.tsx — Three buttons to choose game speed before starting.

  This component is purely presentational: it receives the current difficulty
  and a callback. All decision-making lives in useGameLogic.

  Shown only during the idle phase (before the game starts).
*/

import type { Difficulty } from '../../types/game'
import { DIFFICULTY_CONFIGS } from '../../constants/game'

interface DifficultySelectorProps {
  selected: Difficulty
  onChange: (difficulty: Difficulty) => void
}

function DifficultySelector({ selected, onChange }: DifficultySelectorProps) {
  return (
    <div className="difficulty-selector">
      <p className="difficulty-selector__label">Choose difficulty</p>
      <div className="difficulty-selector__options">
        {/*
          We map over DIFFICULTY_CONFIGS entries to render each option.
          Object.entries() converts { easy: {...}, normal: {...}, hard: {...} }
          into [['easy', {...}], ['normal', {...}], ['hard', {...}]]
          so we can iterate over it with map().
        */}
        {(Object.entries(DIFFICULTY_CONFIGS) as [Difficulty, typeof DIFFICULTY_CONFIGS[Difficulty]][]).map(
          ([key, config]) => (
            <button
              key={key}
              className={[
                'difficulty-btn',
                selected === key ? 'difficulty-btn--selected' : '',
              ].join(' ').trim()}
              onClick={() => onChange(key)}
              aria-pressed={selected === key}
              aria-label={`${config.label} difficulty — ${config.description}`}
            >
              <span className="difficulty-btn__emoji">{config.emoji}</span>
              <span className="difficulty-btn__label">{config.label}</span>
              <span className="difficulty-btn__desc">{config.description}</span>
            </button>
          )
        )}
      </div>
    </div>
  )
}

export default DifficultySelector
