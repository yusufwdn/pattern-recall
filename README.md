# Pattern Recall

A browser-based memory game inspired by the classic Simon Says toy. Watch the sequence of colored buttons light up, then repeat it in the same order. Each round adds one more step — how far can you go?

Built as a learning project to explore React, TypeScript, and modern frontend development.

![Pattern Recall game screenshot](./docs/images/screenshot.png)

---

## How to Play

1. Choose a difficulty — **Easy**, **Normal**, or **Hard**
2. Press **Start Game**
3. Watch the pattern of colored buttons light up
4. Repeat the pattern by clicking the buttons in the same order
5. Each correct round adds one more button to the sequence
6. One wrong click ends the game — try to beat your best score!

**Keyboard shortcuts** (on desktop):

| Key | Action |
|---|---|
| `1` | Red button |
| `2` | Blue button |
| `3` | Green button |
| `4` | Yellow button |
| `Space` / `Enter` | Start / Play Again |

---

## Difficulty Modes

| Mode | Speed | High Score |
|---|---|---|
| 🐢 Easy | Slower pattern, more time to watch | Saved separately |
| 🎮 Normal | Classic Simon Says speed | Saved separately |
| 🔥 Hard | Fast pattern, quick gaps | Saved separately |

All three modes also speed up gradually every 3 rounds within the mode.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | Component system and state management |
| TypeScript | Type safety and self-documenting code |
| Vite | Development server and build tool |
| Web Audio API | Button tones and sound effects (no audio files) |
| CSS Variables | Design system — colors, spacing, typography |
| localStorage | Persists high scores per difficulty mode |

No external UI libraries. No audio files. Everything runs in the browser natively.

---

## Getting Started

**Prerequisites:** Node.js 18 or later

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Open http://localhost:5173 in your browser
```

```bash
# Type-check without building
npx tsc --noEmit

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## Project Structure

```
pattern-recall/
├── src/
│   ├── components/
│   │   ├── GameBoard/          # Main card container
│   │   ├── GameButton/         # Individual colored button
│   │   ├── ScoreDisplay/       # Round / Score / Best chips
│   │   ├── StatusMessage/      # Phase-aware instruction text
│   │   └── DifficultySelector/ # Easy / Normal / Hard toggle
│   ├── hooks/
│   │   ├── useGameLogic.ts     # All game state and logic
│   │   ├── useSound.ts         # Web Audio API tones
│   │   └── useKeyboard.ts      # Global keyboard support
│   ├── types/
│   │   └── game.ts             # TypeScript types and interfaces
│   ├── constants/
│   │   └── game.ts             # Config values and timing functions
│   ├── App.tsx                 # Root component
│   ├── main.tsx                # React entry point
│   └── index.css               # Global styles and design system
└── docs/
    ├── project-overview.md     # What and why
    ├── architecture.md         # Component and data flow
    ├── state-management.md     # Game state machine
    ├── game-flow.md            # Phase transitions
    ├── learning-notes.md       # Beginner-friendly concept explanations
    └── implementation-log.md   # Per-phase build log
```

---

## Game State Machine

The game moves through four phases in a loop:

```
idle ──► showing ──► input ──► result
  ▲                              │
  └──────────────────────────────┘
```

| Phase | What's happening |
|---|---|
| `idle` | Waiting to start. Difficulty selector and Start button visible. |
| `showing` | Pattern plays automatically. Buttons are disabled. |
| `input` | Player's turn. Buttons are enabled and clickable. |
| `result` | Wrong button pressed. Board shakes, then resets to idle. |

---

## Documentation

Detailed notes live in the [`docs/`](docs/) folder:

- [Project Overview](docs/project-overview.md)
- [Architecture](docs/architecture.md)
- [State Management](docs/state-management.md)
- [Game Flow](docs/game-flow.md)
- [Learning Notes](docs/learning-notes.md) — beginner-friendly explanations of every concept introduced
- [Implementation Log](docs/implementation-log.md) — what was built in each phase and why

---

## Accessibility

- Full keyboard navigation (1–4 keys + Space/Enter)
- `aria-live="polite"` on status messages for screen readers
- `aria-pressed` on difficulty selector buttons
- `prefers-reduced-motion` respected — all animations disabled when the OS setting is on
- Focus rings on all interactive elements

---

## License

MIT
