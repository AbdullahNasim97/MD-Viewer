# Lumina: Project Overview

Lumina is a desktop editor for Markdown and LaTeX, built on Electron 35, React 18, Vite 6, Tailwind CSS and KaTeX. The current version is 1.1.0.

## Rules

1. **One screen**: a source file in `src/` or `electron/` has at most 100 lines. `npm test` checks this.
2. **Separate logic from display**: components draw, hooks hold state, and `services/`, `latex/` and `utils/` hold plain functions that can be tested alone.
3. **One source for each fact**: for example, the preview, the outline and `[TOC]` take their heading IDs from the same module.
4. **Minimal interface**: one action bar, a command palette and one side panel. There is no ribbon.
5. **Shared pieces**: dialogs use `ui/ModalDialog`, colours come from `tailwind.config.js` and `styles/palette.css`.

## Status

The redesign that began in September 2026 is complete: the ribbon is gone, the title bar, editor tools, inspector dock, home page and dialogs are split into small modules, and every source file meets the one-screen rule.

See [Architecture](Documentation/ARCHITECTURE.md) for the structure and [Tests](TEST_INFRA.md) for the checks.

## Known limits

- The LaTeX preview reads the document itself and does not run a LaTeX compiler. TikZ drawings appear as source, and page breaks follow `\newpage` and similar commands only.
- Formulas are exported to Word as LaTeX source.
- Installers are not code-signed, so Windows SmartScreen may show a warning.
