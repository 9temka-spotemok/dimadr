// Run with Node.js to rebuild the offline greeting after editing the sources.
import { readFileSync, writeFileSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const types = { svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
function embed(path) {
  const format = path.split('.').pop();
  const data = readFileSync(new URL(path, import.meta.url));
  return 'data:' + types[format] + ';base64,' + data.toString('base64');
}

const css = read('style.css').replace(/assets\/[\w.-]+/g, embed);
const card = read('index.html')
  .replace(/assets\/[\w.-]+/g, embed)
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + css + '\n</style>')
  .replace(/\s*<script defer src="\w+.js"><\/script>/g, '')
  .replace('</body>', () => '<script>\n' + read('music.js') + '\n' + read('card.js') + '\n</script>\n</body>');

const license = '<!--\n' + read('assets/OFL.txt').replaceAll('--', '—') + '\n-->';
writeFileSync(new URL('Dima-39.html', import.meta.url), card + '\n' + license + '\n');
