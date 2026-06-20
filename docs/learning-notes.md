# Learning Notes

This file explains every new concept introduced as we build the game.
Concepts are listed in the order they appear in the project.

---

## Phase 1 Concepts

### What is a Component?

A component is a reusable piece of UI. Think of it like a LEGO brick — you define it once and can place it anywhere, as many times as you want.

In React, a component is just a JavaScript function that returns HTML-like code (called JSX).

```tsx
// A simple component
function GameTitle() {
  return <h1>Pattern Recall</h1>
}
```

### What is JSX?

JSX looks like HTML but it lives inside JavaScript files. It is not real HTML — Vite transforms it into regular JavaScript before the browser sees it.

```tsx
// This JSX:
const element = <h1 className="title">Hello</h1>

// Gets transformed into:
const element = React.createElement('h1', { className: 'title' }, 'Hello')
```

Notice `className` instead of `class` — JSX uses JavaScript names, and `class` is a reserved word in JavaScript.

### What is TypeScript?

TypeScript is JavaScript with types. A "type" describes what kind of data a variable holds.

```ts
// JavaScript — no types, anything goes
let score = 0
score = "hello"  // ← allowed, but this is a bug

// TypeScript — types prevent this
let score: number = 0
score = "hello"  // ← TypeScript catches this as an error immediately
```

### What is Vite?

Vite is a development tool that:
1. Starts a local web server so you can view your app in the browser
2. Watches your files and instantly refreshes the browser when you save
3. Bundles all your files into optimized HTML/CSS/JS for production

### What is `package.json`?

`package.json` is the project's ID card. It lists:
- The project's name and version
- All external libraries the project depends on (like React)
- Scripts you can run with `npm run <script-name>`

### What is `tsconfig.json`?

This file configures the TypeScript compiler — the tool that checks your types. Key settings:
- `"strict": true` — turns on all safety checks (recommended)
- `"jsx": "react-jsx"` — tells TypeScript to understand JSX syntax

### What are CSS Variables?

CSS Variables (also called custom properties) let you name a value and reuse it everywhere.

```css
:root {
  --color-red: #FF4757;  /* defined once */
}

.button-red {
  background: var(--color-red);  /* used anywhere */
}
```

If you ever want to change the shade of red, you change it in one place and it updates everywhere automatically.

---

## Phase 2 Concepts

### What Is a Type in TypeScript?

A type is a description of what shape data must have. It is checked at compile time (when you save the file) — not at runtime (when the browser runs the code). After the check passes, types disappear completely from the JavaScript output.

```ts
// This is a type — it only exists for TypeScript's benefit
type ButtonColor = 'red' | 'blue' | 'green' | 'yellow'

// TypeScript now enforces this everywhere ButtonColor is used
let myButton: ButtonColor = 'red'    // ✅ valid
let myButton: ButtonColor = 'purple' // ❌ TypeScript error: not in the union
```

### What Is a Union Type?

A union type says "this value can be one of these specific options". The `|` symbol means "or".

```ts
type GamePhase = 'idle' | 'showing' | 'input' | 'result'
// GamePhase can be 'idle' OR 'showing' OR 'input' OR 'result'. Nothing else.
```

**Analogy:** A traffic light has a union type. Its color can be `'red' | 'yellow' | 'green'`. It cannot be `'purple'` or `7`. The type describes all legal values.

### What Is an Interface?

An interface describes the shape of an **object** — what properties it has and what type each property is.

```ts
interface GameState {
  phase: GamePhase    // must be one of the four GamePhase values
  pattern: ButtonColor[]  // must be an array of ButtonColor values
  score: number       // must be a number
}
```

**Difference between `type` and `interface`:**
- `type` is for unions, primitives, and simple aliases
- `interface` is for objects with named properties
- In practice, both work for objects. We use `interface` for `GameState` and `ButtonConfig` because they describe object shapes, and `type` for `ButtonColor` and `GamePhase` because they are unions.

### What Is `as const`?

`as const` tells TypeScript to treat an object as completely frozen — no property can ever be reassigned.

```ts
// Without as const
const TIMING = { BUTTON_LIT_MS: 600 }
TIMING.BUTTON_LIT_MS = 9999  // TypeScript allows this — oops

// With as const
const TIMING = { BUTTON_LIT_MS: 600 } as const
TIMING.BUTTON_LIT_MS = 9999  // TypeScript error: cannot assign to read-only property
```

We use `as const` on TIMING because these values should never change at runtime. Freezing them prevents accidental bugs.

### What Is a Magic Number?

A magic number is a raw numeric value in code with no explanation.

```ts
// Magic number — what does 600 mean?
setTimeout(flash, 600)

// Named constant — now it's clear
const TIMING = { BUTTON_LIT_MS: 600 } as const
setTimeout(flash, TIMING.BUTTON_LIT_MS)
```

Named constants make code self-documenting and make tuning easy — change the value in one place, it updates everywhere.

### What Is `import type`?

`import type` is a TypeScript-only import that is guaranteed to be erased from the JavaScript output. It signals clearly that you are importing a type, not a value.

```ts
import type { GamePhase } from './types/game'   // erased at compile time
import { BUTTON_CONFIGS } from './constants/game' // kept — it's a real value
```

Good habit: always use `import type` for types and interfaces. It makes the intent clear and prevents accidentally importing something that has runtime cost.

---

---

## Phase 3 Concepts

### What Are Props?

Props (short for "properties") are how a parent component passes data to a child component. They flow **downward only** — a child cannot send data back up through props.

```tsx
// Parent passes data down as props
<GameButton
  config={buttonConfig}   // ← prop
  isActive={true}         // ← prop
  isDisabled={false}      // ← prop
  onClick={handleClick}   // ← prop (even functions are passed as props!)
/>

// Child receives props in its function parameters
function GameButton({ config, isActive, isDisabled, onClick }: GameButtonProps) {
  // uses them here
}
```

**Analogy:** Props are like arguments you pass to a function. The function uses them but cannot change where they came from.

### What Is Conditional Rendering?

In JSX, you can show or hide elements based on a condition.

```tsx
// Method 1: && operator
// "If phase is idle, render the button. Otherwise render nothing."
{phase === 'idle' && <button>Start Game</button>}

// Method 2: ternary
// "If round > 0, show 'Play Again'. Otherwise show 'Start Game'."
{round > 0 ? 'Play Again' : 'Start Game'}
```

React treats `false`, `null`, and `undefined` as "render nothing" — so `{false && <X />}` displays nothing.

### What Is `aspect-ratio` in CSS?

`aspect-ratio: 1 / 1` keeps an element perfectly square regardless of its width.

```css
.game-button {
  aspect-ratio: 1 / 1;
  /* width is set by the grid. height matches width automatically. */
}
```

Without this, you'd need to use JavaScript to calculate the height, or use a padding hack. `aspect-ratio` is the modern, clean solution.

### What Is BEM Naming?

BEM stands for Block, Element, Modifier. It's a CSS naming convention that makes class names self-explanatory.

```
.game-button           ← Block: the component itself
.game-button--active   ← Modifier: a variation of the block (lit state)
.score-chip__label     ← Element: a part that lives inside the block
```

The double dash (`--`) means "modifier". The double underscore (`__`) means "element of". This prevents class name collisions across different components.

### What Is `filter: brightness()` in CSS?

`filter: brightness(value)` adjusts how bright an element appears. `1` is normal, below `1` is dimmer, above `1` is brighter.

```css
.game-button {
  filter: brightness(0.55);  /* dimmed at rest */
}
.game-button--active {
  filter: brightness(1);     /* full brightness when lit */
}
```

We use this instead of changing colors directly because it works on the `background` set by inline styles — one rule dims or brightens any color.

### What Is `transition` in CSS?

`transition` animates a CSS property change over time instead of snapping instantly.

```css
.game-button {
  transition: filter 150ms ease, box-shadow 150ms ease;
}
```

This means: "When `filter` or `box-shadow` changes, animate the change over 150 milliseconds using an ease curve." Without this, buttons would snap on/off — the `ease` curve makes the change feel smooth and satisfying.

---

## Phase 4 Concepts

### What Is `useState`?

`useState` lets a component remember a value between renders. When the value changes, React re-renders the component automatically.

```ts
const [count, setCount] = useState(0)
// count  → current value (0 initially)
// setCount → function to change the value
```

**Analogy:** Think of `useState` as a sticky note on the component. The note remembers the current value. When you call `setCount(5)`, you replace the note — and React redraws the screen with the new note.

### What Is `useEffect`?

`useEffect` runs code *after* React has rendered the UI. It is used for things that happen outside of rendering — timers, localStorage, network requests.

```ts
useEffect(() => {
  // This code runs after every render where [phase] changed
  console.log("phase changed to:", phase)

  // Optional: return a cleanup function
  return () => {
    console.log("cleaning up before next run")
  }
}, [phase]) // ← dependency array
```

**Analogy:** `useEffect` is like a reaction to a change. "Whenever `phase` changes, do this thing." The cleanup is what you undo before doing it again.

### What Is the Dependency Array in `useEffect`?

The second argument to `useEffect` controls *when* the effect runs:

```ts
useEffect(() => { ... })            // runs after EVERY render (no array)
useEffect(() => { ... }, [])        // runs only ONCE on mount (empty array)
useEffect(() => { ... }, [phase])   // runs when 'phase' changes
```

Choosing the right dependencies is one of the most important skills in React.

### Why Use `setGameState(prev => ...)` Instead of `setGameState({...gameState, ...})`?

Inside a `setTimeout`, the `gameState` variable is a **stale closure** — it captured the state value at the time the timeout was created, not at the time it fires.

```ts
// Dangerous — gameState might be stale by the time this fires
setTimeout(() => {
  setGameState({ ...gameState, activeButton: null })
}, 600)

// Safe — prev is always the latest state at the time the timeout fires
setTimeout(() => {
  setGameState(prev => ({ ...prev, activeButton: null }))
}, 600)
```

The `prev =>` form (called a **functional update**) asks React: "Give me the most current state, then I'll tell you what it should become." This is always safe inside async callbacks.

### What Is a Custom Hook?

A custom hook is a function whose name starts with `use` and can call other hooks inside it. That is the entire rule.

```ts
// This is a custom hook — it calls useState and useEffect
function useGameLogic() {
  const [gameState, setGameState] = useState(...)
  useEffect(() => { ... }, [...])
  return { gameState, startGame, handleButtonClick }
}

// Usage in a component — it feels like any other function call
function App() {
  const { gameState, startGame } = useGameLogic()
}
```

Custom hooks are how you extract logic out of components so they can be reused or simply kept out of the way. They are not a special React feature — just a naming convention that unlocks hook usage.

### What Is `localStorage`?

`localStorage` is a key-value store built into every browser. It survives page refreshes and browser restarts. Values must be strings.

```ts
// Save
localStorage.setItem('high-score', '42')

// Load
const value = localStorage.getItem('high-score') // "42" (string)
const number = parseInt(value ?? '0', 10)        // 42 (number)

// Remove
localStorage.removeItem('high-score')
```

It is persistent (survives refresh), synchronous (no `await`), and limited to ~5MB per domain. Perfect for a game's high score.

### What Is Immutability?

Immutability means never modifying a value — only creating a new one with the changes applied.

```ts
// Mutation — BAD in React
gameState.pattern.push(newColor)       // modifies the existing array

// Immutability — GOOD in React
const newPattern = [...gameState.pattern, newColor]  // creates a new array
setGameState(prev => ({ ...prev, pattern: newPattern }))
```

React uses **reference equality** to detect changes. If you mutate an array in place, React sees the same reference and thinks nothing changed — so it won't re-render. Creating a new array gives React a new reference, signalling "this changed, please re-render."

---

## Phase 5 Concepts

### What Is the Web Audio API?

The Web Audio API is a browser-built-in system for creating and processing sound in JavaScript. No library required.

The key concept is a **signal chain** — audio flows through connected nodes like water through pipes:

```
OscillatorNode  →  GainNode  →  AudioContext.destination
(generates wave)   (controls volume)   (your speakers)
```

```ts
const ctx = new AudioContext()
const oscillator = ctx.createOscillator()
const gainNode = ctx.createGain()

oscillator.connect(gainNode)
gainNode.connect(ctx.destination)

oscillator.frequency.value = 440  // 440 Hz = note A4
oscillator.start()
oscillator.stop(ctx.currentTime + 0.5)
```

### What Is a Sine Wave vs Sawtooth Wave?

Sound is a waveform — a repeating shape that vibrates the air.

| Wave type | Shape | Sound quality |
|---|---|---|
| `sine` | Smooth curve | Pure, clean, musical — like a flute |
| `sawtooth` | Jagged ramp | Harsh, buzzy — like a video game error sound |
| `square` | On/off steps | Hollow, retro — like an old Game Boy |
| `triangle` | Pointy triangle | Soft, between sine and square |

We use `sine` for button tones (musical) and `sawtooth` for the error buzzer (harsh = "wrong").

### What Is an Exponential Ramp in Audio?

Human hearing is logarithmic — halving the frequency sounds like "one octave down". Fade-outs sound more natural when the volume also follows a curve rather than a straight line.

```ts
// Linear fade (sounds abrupt at the end)
gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5)

// Exponential fade (sounds natural, like a piano note dying)
gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
// Note: cannot ramp to exactly 0 (exponential curves never reach zero)
```

### What Is `useRef` Used For (Besides DOM Elements)?

`useRef` creates a container that persists across renders without triggering re-renders when it changes.

We used it two ways in Phase 5:

```ts
// 1. Storing the AudioContext (recreating it on every render would be expensive)
const audioContextRef = useRef<AudioContext | null>(null)

// 2. The "sound ref pattern" — a ref that holds the latest version of functions
const soundRef = useRef({ playTone, playError, playSuccess })
soundRef.current = { playTone, playError, playSuccess }  // update every render
```

The second pattern solves the "stale closure in useEffect" problem without adding the functions to the dependency array.

### What Is `@keyframes` in CSS?

`@keyframes` defines an animation sequence as a series of steps over time.

```css
@keyframes shake {
  0%   { transform: translateX(0); }    /* start position */
  25%  { transform: translateX(-10px); } /* move left */
  50%  { transform: translateX(10px); }  /* move right */
  100% { transform: translateX(0); }    /* back to start */
}

/* Apply the animation to an element */
.game-board--shake {
  animation: shake 0.5s ease;
}
```

The browser automatically interpolates between keyframes. `0.5s ease` means "run once over half a second with an ease timing curve."

---

## Phase 6 Concepts

### What Is Accessibility (a11y)?

Accessibility means making software usable by everyone — including people who use screen readers, keyboard-only navigation, or have motion sensitivity.

The abbreviation "a11y" comes from "accessibility" having 11 letters between the 'a' and 'y'.

### What Is `aria-live`?

`aria-live` tells screen readers to watch an element and announce its content whenever it changes — without the user needing to navigate there.

```tsx
<p aria-live="polite" role="status">
  Watch carefully...
</p>
```

| Value | Behaviour |
|---|---|
| `"polite"` | Wait for screen reader to finish speaking, then announce |
| `"assertive"` | Interrupt immediately and announce |
| `"off"` (default) | Never announce automatically |

Use `"polite"` for non-urgent updates like game status. Use `"assertive"` only for truly urgent alerts (like an error that blocks the user).

### What Is `role` in HTML?

The `role` attribute tells assistive technologies what an element semantically is, even if it doesn't look like a standard HTML tag.

```tsx
<p role="status">     /* this is a status region */
<div role="group">    /* this is a group of related controls */
<div role="alert">    /* this is an urgent alert */
```

Combined with `aria-live`, `role="status"` is the standard way to create live announcement regions for status updates.

### What Is `prefers-reduced-motion`?

Some users experience dizziness or nausea from animations on screen (vestibular disorder). Modern operating systems let users opt into "reduce motion" in accessibility settings. Browsers expose this preference as a CSS media query.

```css
/* Normal styles */
.game-board--shake {
  animation: shake 0.5s ease;
}

/* Styles for users who prefer less motion */
@media (prefers-reduced-motion: reduce) {
  .game-board--shake {
    animation: none;
  }
}
```

Honouring this preference is a basic accessibility requirement. The game is fully playable with no animations.

### What Is the `(hover: hover)` Media Query?

This media query detects whether the primary input device can hover (i.e., a mouse). Touch-only devices (phones, tablets) cannot hover.

```css
/* Only shown on devices with a mouse */
@media (hover: hover) {
  .keyboard-hint {
    display: block;
  }
}
```

This is cleaner than reading `navigator.userAgent` in JavaScript — the browser handles the detection automatically.

### What Is a Global Event Listener?

A global event listener attaches to `window` and fires for every event of that type anywhere on the page.

```ts
window.addEventListener('keydown', handleKeyDown)  // attach
window.removeEventListener('keydown', handleKeyDown) // remove
```

The cleanup (remove) is critical. If you forget it and the component re-renders or unmounts, you get duplicate listeners — the same key press triggers the handler twice (or more).

Using `useEffect` with a cleanup function handles this correctly:

```ts
useEffect(() => {
  window.addEventListener('keydown', handler)
  return () => window.removeEventListener('keydown', handler) // cleanup
}, [])
```
