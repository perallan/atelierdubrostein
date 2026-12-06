// Set the server-rendered title: social crawlers do not run the manager JS.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const page = new URL('../design/storybook-static/index.html', import.meta.url);
const source = await readFile(page, 'utf8');
if (!/<title>[^<]*<\/title>/.test(source)) throw new Error('Storybook title missing');
const icon = await readFile(new URL('../icon.svg', import.meta.url));
const iconName = `favicon-adb-${createHash('sha256').update(icon).digest('hex').slice(0,12)}.svg`;
await writeFile(new URL(`../design/storybook-static/${iconName}`, import.meta.url), icon);
await writeFile(page, source
  .replace(/<title>[^<]*<\/title>/, '<title>Et felles formspråk — ADB Design</title>')
  .replace('href="./favicon.svg"', `href="./${iconName}"`));
