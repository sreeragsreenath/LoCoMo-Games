// Copies the QR code library and fonts from node_modules into web/, so players never have to run npm.
// After updating a package, run: npm run vendor
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const FILES = {
  'qrcode.js': 'qrcode-generator/dist/qrcode.js',
  'bowlby.woff2': '@fontsource/bowlby-one/files/bowlby-one-latin-400-normal.woff2',
  'outfit.woff2': '@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2',
};

const read = (...p) => fs.readFileSync(path.join(root, ...p));
const stale = () => Object.entries(FILES).filter(([to, from]) => !read('web', to).equals(read('node_modules', from)));

if (process.argv.includes('--check')) {
  const old = stale().map(([to]) => to);
  if (old.length) {
    console.error(`Out of date in web/: ${old.join(', ')}. Run: npm run vendor`);
    process.exit(1);
  }
} else {
  for (const [to, from] of Object.entries(FILES))
    fs.copyFileSync(path.join(root, 'node_modules', from), path.join(root, 'web', to));
}
