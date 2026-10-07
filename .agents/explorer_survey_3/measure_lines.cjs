const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, '../../Source Code/src');

function getFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(filePath));
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.css')) {
      results.push(filePath);
    }
  }
  return results;
}

const files = getFiles(srcDir);
const report = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n').length;
  const relPath = path.relative(srcDir, file).replace(/\\/g, '/');
  report.push({ relPath, lines });
}

report.sort((a, b) => b.lines - a.lines);

console.log(`TOTAL_FILES: ${report.length}`);
const over100 = report.filter(f => f.lines > 100);
console.log(`FILES_OVER_100: ${over100.length}`);
const underOrEqual100 = report.filter(f => f.lines <= 100);
console.log(`FILES_UNDER_OR_EQUAL_100: ${underOrEqual100.length}`);

console.log('\n--- TOP FILES OVER 100 LINES ---');
for (const f of over100) {
  console.log(`${f.lines.toString().padStart(5, ' ')} lines : ${f.relPath}`);
}
