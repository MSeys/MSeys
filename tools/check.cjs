// Checks what GitHub shows of the profile README: every picture and file of this repository it names is there, every
// picture says what it shows, and the Writing list still has the markers its workflow fills.
//   node tools/check.cjs
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const named = [
  ...[...readme.matchAll(/(?:src|srcset|href)="\.\/([^"]+)"/g)].map(match => match[1]),
  // The trace viewer takes the address of the trace as a parameter, so it stands there encoded.
  ...[...readme.matchAll(/https%3A%2F%2Fraw\.githubusercontent\.com%2FMSeys%2FMSeys%2Fmain%2F([^)\s"]+)/g)].map(match => decodeURIComponent(match[1])),
];
const wrong = named.filter(file => !fs.existsSync(path.join(root, file))).map(file => `missing file: ${file}`);
for (const [picture] of readme.matchAll(/<img [^>]*>/g)) if (!/ alt="[^"]+"/.test(picture)) wrong.push(`picture without words: ${picture}`);
for (const marker of ['<!-- BLOG-POST-LIST:START -->', '<!-- BLOG-POST-LIST:END -->']) if (!readme.includes(marker)) wrong.push(`missing marker: ${marker}`);
if (!named.length) wrong.push('no files found in the README');

if (wrong.length) {
  console.error(wrong.join('\n'));
  process.exit(1);
}
console.log(`${named.length} files named by the README are there`);
