# Implementation Log

A chronological record of what was built, why, and what was learned.

---

## Phase 1 — Project Setup and Architecture

**Date:** 2026-06-21

### What Was Built

- `package.json` — project identity and dependency list
- `vite.config.ts` — Vite build tool configuration
- `tsconfig.json` — TypeScript compiler configuration
- `index.html` — the single HTML shell; React mounts into `<div id="root">`
- `src/main.tsx` — entry point; calls `createRoot` to hand the DOM to React
- `src/App.tsx` — root component; currently shows a placeholder screen
- `src/index.css` — global styles and full CSS design system (variables for colors, spacing, typography)
- `src/vite-env.d.ts` — TypeScript declarations for Vite-specific types
- `docs/` folder with all 6 documentation files

### Why These Files Exist in This Order

The configuration files (`package.json`, `tsconfig.json`, `vite.config.ts`) must exist before any source code because:
- npm needs `package.json` to know what to install
- TypeScript needs `tsconfig.json` to know how to check types
- Vite needs `vite.config.ts` to know how to compile JSX

### Key Decisions

| Decision | Reason |
|---|---|
| Single `index.css` instead of CSS Modules | Simpler to understand for now; CSS Modules introduced when complexity justifies it |
| CSS variables for entire design system | One source of truth for all colors, sizes, and spacing |
| Nunito font | Rounded, friendly letterforms — appropriate for a kids' game |
| Dark background (`#0F0F1A`) | Makes glowing buttons pop dramatically; modern game aesthetic |
| Placeholder `App.tsx` | Confirms the project works before adding any game logic |

### Lessons Learned

- Vite cannot be scaffolded non-interactively when a non-empty directory is detected — files were created manually instead, which reveals exactly what a Vite project actually needs
- Every file in the initial setup has a specific job — nothing is boilerplate without purpose

---

---

## Phase 2 — Game Types and State Design

**Date:** 2026-06-21

### What Was Built

- `src/types/game.ts` — four TypeScript types: `ButtonColor`, `GamePhase`, `GameState`, `ButtonConfig`
- `src/constants/game.ts` — four constants: `BUTTON_CONFIGS`, `TIMING`, `BUTTON_COLORS`, `INITIAL_GAME_STATE`
- `src/App.tsx` — updated to import types/constants as a compile-time smoke test

### Key Decisions

| Decision | Reason |
|---|---|
| String union types over enums | Enums compile to JavaScript objects with unexpected behavior; union types compile to nothing |
| `interface` for objects, `type` for unions | Conventional TypeScript style; makes intent clear |
| `as const` on TIMING | Prevents accidental mutation of timing values at runtime |
| Deriving `BUTTON_COLORS` from `BUTTON_CONFIGS` | Single source of truth — adding a 5th button requires editing only `BUTTON_CONFIGS` |
| `INITIAL_GAME_STATE` as a constant | Resetting the game is always one line: `setState(INITIAL_GAME_STATE)` |

### TypeScript Check Result

`npx tsc --noEmit` — zero errors. All types resolve correctly.

### Lessons Learned

- Types and values are different things in TypeScript. Types are erased; values stay.
- A state machine (`GamePhase`) forces you to think about every possible situation the game can be in before writing any logic.
- Naming constants (TIMING.BUTTON_LIT_MS) is always better than magic numbers (600).

*Future phases will each add a section to this log.*
