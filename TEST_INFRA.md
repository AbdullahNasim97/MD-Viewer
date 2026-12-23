# Tests

Run from the repository root or from `Source Code/`:

```bash
npm test         # all tests
npm run verify   # type-check, then all tests
```

## How they work

The tests use Node's built-in runner. `tests/helpers/app.mjs` bundles the app's real modules with esbuild before each file runs, so a test can never pass against a copy of the code.

| File in `tests/unit/` | What it covers |
| :--- | :--- |
| `editing.test.js` | Line edits, bold and other markers, auto-closing pairs, headings, lists, inserted blocks |
| `tables.test.js` | Row and column edits in Markdown and LaTeX tables, new tables |
| `latex.test.js` | Parser, numbering, macros, contents links, problems, packages, every LaTeX template |
| `conversion.test.js` | Markdown to LaTeX and back |
| `references.test.js` | Reference styles, completion, image paths |
| `workspace.test.js` | Tabs, session, shortcuts, heading IDs, ZIP files, saved templates |
| `safety.test.js` | File access grants, external links, line endings, HTML cleaning |
| `export.test.js` | Images stored in exported files |
| `one-screen.test.js` | No source file is longer than 100 lines |

## Not covered

React components are only tested through the LaTeX preview. Opening, saving, exporting and window behaviour need the desktop app, so check them by hand before a release.
