# Lumina: Export

Every export starts from the rendered preview, drawn in light colours whatever the app theme is.

| Format | How it is made | Images | Diagrams | Formulas |
| :--- | :--- | :--- | :--- | :--- |
| PDF | Chromium's `printToPDF`, A4 with 0.5-inch margins | Kept | Vector | Drawn |
| Word (`.docx`) | `html-to-docx` in the main process | Stored in the file | Pictures (PNG) | LaTeX source |
| HTML | One page with its styles inside | Stored in the file | Vector (SVG) | MathML |
| LaTeX project (`.zip`) | The source files of the project | | | |

## Steps

1. `hooks/useExportSuite.ts` shows the preview if it is hidden and switches to light colours.
2. `utils/exportDocument.ts` copies the preview without buttons and converts the formulas. For Word, `utils/svgToPng.ts` turns diagrams into pictures.
3. `electron/exportHandlers.ts` asks where to save. `electron/embedImages.ts` puts local images inside the HTML or Word file.

`styles/print.css` hides the app's own controls in a PDF. A document's own title, contents list and margin notes stay.

## Limits

- Word can store PNG, JPEG, GIF and BMP images. Any other image, and any image on the web, is replaced by its description.
- HTML exports still link to images on the web.
