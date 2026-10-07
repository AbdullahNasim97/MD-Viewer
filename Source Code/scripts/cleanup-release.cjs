const fs = require('fs');
const path = require('path');

const releaseDir = path.resolve(__dirname, '../../Releases');

if (fs.existsSync(releaseDir)) {
  const items = fs.readdirSync(releaseDir);

  for (const item of items) {
    const itemPath = path.join(releaseDir, item);
    // Remove the unpacked staging directory and metadata files
    if (item === 'win-unpacked') {
      console.log('Cleaning up temporary staging directory:', item);
      fs.rmSync(itemPath, { recursive: true, force: true });
    } else if (item.endsWith('.blockmap') || item.endsWith('-debug.yml') || item.endsWith('.yml')) {
      console.log('Cleaning up build metadata file:', item);
      fs.rmSync(itemPath, { force: true });
    }
  }

  console.log('Releases directory cleaned. Only distribution installers retained:');
  const remaining = fs.readdirSync(releaseDir);
  for (const file of remaining) {
    console.log(' -', file);
  }
}
