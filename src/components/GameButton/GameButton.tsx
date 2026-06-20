/*
  GameButton.tsx — One of the four colored game buttons.

  This component has no idea what "the game" is. It only knows:
  - what color it is (via config)
  - whether it's currently lit up (isActive)
  - whether clicking is allowed (isDisabled)
  - what to call when clicked (onClick)

  Keeping components ignorant of game logic makes them easy to test,
  reuse, and reason about independently.
*/

import type { ButtonConfig } from '../../types/game'

interface GameButtonProps {
  // All visual identity info for this button (color, label, CSS vars)
  config: ButtonConfig

  // True when this button is the one currently being shown in the pattern
  isActive: boolean

  // True when the player is not allowed to click (during showing/result phases)
  isDisabled: boolean

  // Called when the player clicks this button during the input phase
  onClick: () => void
}

function GameButton({ config, isActive, isDisabled, onClick }: GameButtonProps) {
  /*
    We build the className string dynamically.
    Every button always gets 'game-button'.
    When this button is lit, it also gets 'game-button--active'.
    The '--active' suffix is a BEM naming convention (Block__Element--Modifier).
  */
  const className = [
    'game-button',
    isActive ? 'game-button--active' : '',
  ].join(' ').trim()

  /*
    Inline styles handle the per-button color and glow.
    We use CSS variable references (var(--color-red)) rather than
    hardcoded hex values so that if we ever change a color in index.css,
    the button automatically reflects it — no changes needed here.

    box-shadow is only applied when the button is active (lit).
    When inactive, box-shadow is 'none' so there is no residual glow.
  */
  const style: React.CSSProperties = {
    background: `var(${config.cssVar})`,
    boxShadow: isActive ? `var(${config.glowVar})` : 'none',
  }

  return (
    <button
      className={className}
      style={style}
      disabled={isDisabled}
      onClick={onClick}
      /*
        aria-label gives screen readers something meaningful to announce.
        Without it, a screen reader would say "button" — not very helpful.
        With it, it says "Red button" or "Blue button".
      */
      aria-label={`${config.label} button`}
      aria-pressed={isActive}
    />
  )
}

export default GameButton
