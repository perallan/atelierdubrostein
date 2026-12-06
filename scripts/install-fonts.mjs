// Download the selected font and license, then rebuild references. No npm package
// or runtime third-party font service is needed on the production website.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const directory=new URL('../fonts/',import.meta.url);
const stylesheet='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@100..700&display=swap';
async function get(url) {
  const response=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'}});
  if(!response.ok) throw Error(`${response.status}: ${url}`);
  return response;
}
try {
  const css=await (await get(stylesheet)).text();
  const blocks=[...css.matchAll(/\/\*\s*(latin(?:-ext)?)\s*\*\/\s*(@font-face\s*\{[^}]+\})/g)];
  if(!blocks.some(([_,subset])=>subset==='latin')) throw Error('Latin font rules missing; no files changed.');
  const files=await Promise.all(blocks.map(async([_,subset,block])=>{
    const url=block.match(/url\(([^)]+)\)/)?.[1].replace(/["']/g,'');
    if(!url?.startsWith('https://fonts.gstatic.com/')) throw Error('Unexpected font source.');
    const bytes=Buffer.from(await (await get(url)).arrayBuffer());
    if(bytes.subarray(0,4).toString()!=='wOF2') throw Error('Expected WOFF2 font.');
    const sha256=createHash('sha256').update(bytes).digest('hex');
    const filename=`ibm-plex-sans-${subset}-${sha256.slice(0,12)}.woff2`;
    return {filename,bytes,sha256,source:url,rule:block.replace(/url\([^)]+\)/,`url('./${filename}')`)};
  }));
  const license=await (await get('https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/OFL.txt')).text();
  if(!license.includes('SIL OPEN FONT LICENSE')) throw Error('Font license validation failed.');
  await mkdir(directory,{recursive:true});
  for(const font of files) await writeFile(new URL(font.filename,directory),font.bytes);
  await writeFile(new URL('OFL-IBM-Plex-Sans.txt',directory),license);
  await writeFile(new URL('ibm-plex-sans.css',directory),'/* IBM Plex Sans / SIL Open Font License 1.1 / self-hosted */\n'+files.map(file=>file.rule).join('\n')+'\n');
  await writeFile(new URL('manifest.json',directory),JSON.stringify({family:'IBM Plex Sans',source:stylesheet,files:files.map(({filename,sha256,source})=>({filename,sha256,source}))},null,2)+'\n');
  execFileSync('python3',['scripts/build-products.py'],{cwd:root,stdio:'inherit'});
  // Keep existing pages' font and shared CSS URLs fresh after manual FTP updates.
  for(const name of ['index.html','roads/index.html']) {
    let html=await readFile(new URL('../'+name,import.meta.url),'utf8');
    for(const asset of ['fonts/ibm-plex-sans.css','typography.css','tokens.css','styles.css','leave.css']) {
      const hash=createHash('sha256').update(await readFile(new URL('../'+asset,import.meta.url))).digest('hex').slice(0,12);
      html=html.replace(new RegExp(`href="/?${asset.replaceAll('.','\\.')}(?:\\?v=[^"]*)?"`,'g'),`href="/${asset}?v=${hash}"`);
    }
    await writeFile(new URL('../'+name,import.meta.url),html);
  }
  console.log(`Installed ${files.length} self-hosted IBM Plex Sans WOFF2 subsets and OFL license. Rebuild Storybook; review before FTP.`);
} catch(error) {
  console.error(`Font installation failed: ${error.message}`);
  process.exitCode=1;
}
