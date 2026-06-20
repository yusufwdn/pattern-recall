# Architecture

## Folder Structure

```
pattern-recall/
├── docs/                   ← All documentation lives here
│   ├── project-overview.md
│   ├── architecture.md     ← This file
│   ├── state-management.md
│   ├── game-flow.md
│   ├── learning-notes.md
│   └── implementation-log.md
│
├── src/                    ← All source code lives here
│   ├── components/         ← UI building blocks (added in Phase 3)
│   │   ├── GameBoard/
│   │   ├── GameButton/
│   │   ├── ScoreDisplay/
│   │   └── StatusMessage/
│   │
│   ├── hooks/              ← Custom React hooks (added in Phase 4)
│   │   └── useGameLogic.ts
│   │
│   ├── types/              ← TypeScript type definitions (added in Phase 2)
│   │   └── game.ts
│   │
│   ├── App.tsx             ← Root component — assembles everything
│   ├── main.tsx            ← Entry point — mounts React into index.html
│   ├── index.css           ← Global styles and CSS design system
│   └── vite-env.d.ts       ← Tells TypeScript about Vite-specific features
│
├── index.html              ← The one HTML file. React renders into <div id="root">
├── package.json            ← Lists all dependencies and npm scripts
├── vite.config.ts          ← Vite configuration
├── tsconfig.json           ← TypeScript compiler configuration
└── CLAUDE.md               ← AI assistant instructions
```

## Component Tree (Planned)

```
App
└── GameBoard
    ├── ScoreDisplay      (shows round number and high score)
    ├── GameButton × 4    (the four colored buttons)
    └── StatusMessage     (shows "Watch carefully...", "Your turn!", etc.)
```

## Design Decisions

### Why one CSS file instead of CSS Modules?

CSS Modules create a separate `.module.css` file for each component and automatically generate unique class names to prevent conflicts. We will introduce CSS Modules once there are enough components to show why they matter. For now, a single global CSS file with clearly named classes is easier to understand.

### Why no state management library (like Zustand or Redux)?

All game state — the pattern, the player's progress, the current phase — can live in a single custom hook `useGameLogic`. When your state fits in one place, adding a library just adds complexity without benefit. This also teaches the fundamentals of React state before introducing abstractions.

### Why separate `types/` folder?

TypeScript type definitions describe the shape of your data. Keeping them in one place means you can understand the entire data model of the game by reading one file. It also prevents circular imports.
