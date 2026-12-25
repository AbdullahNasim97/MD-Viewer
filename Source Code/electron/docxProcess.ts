/** Runs as its own process: converting a long document takes seconds and would freeze the window */
process.parentPort.once('message', async ({ data }) => {
  try {
    const module = await import('html-to-docx');
    const convert = (module as any).default ?? module;
    const docx = await convert(data.html, null, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
      title: data.title,
    });
    process.parentPort.postMessage({ docx: new Uint8Array(docx) });
  } catch (err) {
    process.parentPort.postMessage({ error: err instanceof Error ? err.message : String(err) });
  }
});
