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

*More concepts will be added here as new phases are built.*
