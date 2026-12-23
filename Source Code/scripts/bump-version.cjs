const fs = require('fs');
const path = require('path');

const newVersion = process.argv[2];

if (!newVersion) {
  console.error('Usage: node bump-version.cjs <new-version> (e.g. node bump-version.cjs 0.8.3)');
  process.exit(1);
}

// Validate semver format: X.Y.Z
const semverRegex = /^\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?$/;
if (!semverRegex.test(newVersion)) {
  console.error(`Invalid semver version: ${newVersion}. Format must be X.Y.Z (e.g., 0.8.3)`);
  process.exit(1);
}

const rootPackagePath = path.resolve(__dirname, '../../package.json');
const sourcePackagePath = path.resolve(__dirname, '../package.json');

function updatePackageVersion(filePath) {
  if (fs.existsSync(filePath)) {
    const pkg = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const oldVersion = pkg.version;
    pkg.version = newVersion;
    fs.writeFileSync(filePath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
    console.log(`Updated ${path.relative(process.cwd(), filePath)}: ${oldVersion} -> ${newVersion}`);
  }
}

updatePackageVersion(rootPackagePath);
updatePackageVersion(sourcePackagePath);

// The lock file repeats the version twice
const lockPath = path.resolve(__dirname, '../package-lock.json');
const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
lock.version = newVersion;
lock.packages[''].version = newVersion;
fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n', 'utf8');

console.log(`Successfully bumped Lumina to v${newVersion}!`);
