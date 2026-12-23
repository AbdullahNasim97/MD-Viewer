const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const pngToIcoRaw = require('png-to-ico');
const pngToIco = pngToIcoRaw.default || pngToIcoRaw;

app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('disable-software-rasterizer');

async function renderSvgToPng(svgPath, size) {
  const win = new BrowserWindow({
    width: size,
    height: size,
    show: false,
    frame: false,
    transparent: true,
    webPreferences: {
      offscreen: true,
    },
  });

  // The text lines in the mark blur at small sizes, so those show the letter alone
  const source = fs.readFileSync(svgPath, 'utf8');
  const svgContent = size <= 24 ? source.replace(/<path id="lines"[^>]*\/>/, '') : source;
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          html, body { width: 100%; height: 100%; background: transparent; overflow: hidden; display: flex; align-items: center; justify-content: center; }
          svg { width: 100%; height: 100%; }
        </style>
      </head>
      <body>
        ${svgContent}
      </body>
    </html>
  `;

  await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  // Small delay to ensure any SVG gradients/filters have rendered
  await new Promise((resolve) => setTimeout(resolve, 300));
  const image = await win.webContents.capturePage({ x: 0, y: 0, width: size, height: size });
  win.close();
  return image.toPNG();
}

app.whenReady().then(async () => {
  try {
    const buildDir = path.resolve(__dirname, '../build');
    if (!fs.existsSync(buildDir)) {
      fs.mkdirSync(buildDir, { recursive: true });
    }

    const sizes = [16, 24, 32, 48, 64, 128, 256];
    const logoSvg = path.resolve(__dirname, '../public/logo.svg');
    const fileSvg = path.resolve(__dirname, '../public/file-md-icon.svg');

    console.log('Generating LuminaMD App Icon multi-resolution PNGs...');
    const appPngBuffers = [];
    for (const size of sizes) {
      const pngBuffer = await renderSvgToPng(logoSvg, size);
      appPngBuffers.push(pngBuffer);
    }
    // Save primary 256x256 to public and build
    fs.writeFileSync(path.resolve(__dirname, '../public/logo.png'), appPngBuffers[appPngBuffers.length - 1]);
    fs.writeFileSync(path.join(buildDir, 'icon.png'), appPngBuffers[appPngBuffers.length - 1]);

    console.log('Packaging build/icon.ico...');
    const appIco = await pngToIco(appPngBuffers);
    fs.writeFileSync(path.join(buildDir, 'icon.ico'), appIco);
    console.log('App icon.ico generated successfully at build/icon.ico (' + appIco.length + ' bytes)');

    console.log('Generating LuminaMD File Document Icon multi-resolution PNGs...');
    const filePngBuffers = [];
    for (const size of sizes) {
      const pngBuffer = await renderSvgToPng(fileSvg, size);
      filePngBuffers.push(pngBuffer);
    }
    fs.writeFileSync(path.resolve(__dirname, '../public/file-md-icon.png'), filePngBuffers[filePngBuffers.length - 1]);
    fs.writeFileSync(path.join(buildDir, 'file-icon.png'), filePngBuffers[filePngBuffers.length - 1]);

    console.log('Packaging build/file-icon.ico...');
    const fileIco = await pngToIco(filePngBuffers);
    fs.writeFileSync(path.join(buildDir, 'file-icon.ico'), fileIco);
    console.log('File icon.ico generated successfully at build/file-icon.ico (' + fileIco.length + ' bytes)');

    console.log('All icons generated successfully!');
    app.exit(0);
  } catch (err) {
    console.error('Error generating icons:', err);
    app.exit(1);
  }
});
