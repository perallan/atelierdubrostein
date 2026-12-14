// Download the site's fonts and their licenses, then rebuild references. No npm package
// or runtime third-party font service is needed on the production website.
//
// IBM Plex Sans is the body font. DM Sans (homepage wordmark) and Instrument Serif
// (Roads editorial italics) are existing display faces, self-hosted here instead of
// being requested from Google at runtime. Do not add new families to this list
// without an approved design decision.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const directory=new URL('../fonts/',import.meta.url);
const FAMILIES=[
  {family:'IBM Plex Sans',slug:'ibm-plex-sans',license:'ibmplexsans',stylesheet:'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@100..700&display=swap'},
  {family:'DM Sans',slug:'dm-sans',license:'dmsans',stylesheet:'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400..800&display=swap'},
  {family:'Instrument Serif',slug:'instrument-serif',license:'instrumentserif',stylesheet:'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap'},
];
// Hand-maintained pages that load the font stylesheets directly.
const PAGES=['index.html','roads/index.html'];
const PAGE_ASSETS=['fonts/ibm-plex-sans.css','fonts/dm-sans.css','fonts/instrument-serif.css','typography.css','tokens.css','styles.css','interactions.css','navigation.css','leave.css'];

async function get(url) {
  const response=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'}});
  if(!response.ok) throw Error(`${response.status}: ${url}`);
  return response;
}

async function download({family,slug,license,stylesheet}) {
  const css=await (await get(stylesheet)).text();
  const blocks=[...css.matchAll(/\/\*\s*(latin(?:-ext)?)\s*\*\/\s*(@font-face\s*\{[^}]+\})/g)];
  if(!blocks.some(([_,subset])=>subset==='latin')) throw Error(`${family}: Latin font rules missing; no files changed.`);
  const files=await Promise.all(blocks.map(async([_,subset,block])=>{
    const url=block.match(/url\(([^)]+)\)/)?.[1].replace(/["']/g,'');
    if(!url?.startsWith('https://fonts.gstatic.com/')) throw Error(`${family}: unexpected font source.`);
    const bytes=Buffer.from(await (await get(url)).arrayBuffer());
    if(bytes.subarray(0,4).toString()!=='wOF2') throw Error(`${family}: expected WOFF2 font.`);
    const sha256=createHash('sha256').update(bytes).digest('hex');
    const style=block.match(/font-style:\s*(\w+)/)?.[1]||'normal';
    const filename=`${slug}-${style==='italic'?'italic-':''}${subset}-${sha256.slice(0,12)}.woff2`;
    return {filename,bytes,sha256,source:url,rule:block.replace(/url\([^)]+\)/,`url('./${filename}')`)};
  }));
  const licenseText=await (await get(`https://raw.githubusercontent.com/google/fonts/main/ofl/${license}/OFL.txt`)).text();
  if(!licenseText.includes('SIL OPEN FONT LICENSE')) throw Error(`${family}: font license validation failed.`);
  return {family,slug,stylesheet,files,licenseText};
}

try {
  // Download everything before writing anything, so a failure changes no files.
  const results=await Promise.all(FAMILIES.map(download));
  await mkdir(directory,{recursive:true});
  for(const {family,slug,files,licenseText} of results) {
    for(const font of files) await writeFile(new URL(font.filename,directory),font.bytes);
    await writeFile(new URL(`OFL-${family.replaceAll(' ','-')}.txt`,directory),licenseText);
    await writeFile(new URL(`${slug}.css`,directory),`/* ${family} / SIL Open Font License 1.1 / self-hosted */\n`+files.map(file=>file.rule).join('\n')+'\n');
  }
  await writeFile(new URL('manifest.json',directory),JSON.stringify({
    families:results.map(({family,slug,stylesheet,files})=>({family,stylesheet:`${slug}.css`,source:stylesheet,files:files.map(({filename})=>filename)})),
    files:results.flatMap(({files})=>files.map(({filename,sha256,source})=>({filename,sha256,source}))),
  },null,2)+'\n');
  execFileSync('python3',['scripts/build-products.py'],{cwd:root,stdio:'inherit'});
  // Keep existing pages' font and shared CSS URLs fresh after manual FTP updates.
  for(const name of PAGES) {
    let html=await readFile(new URL('../'+name,import.meta.url),'utf8');
    for(const asset of PAGE_ASSETS) {
      const hash=createHash('sha256').update(await readFile(new URL('../'+asset,import.meta.url))).digest('hex').slice(0,12);
      html=html.replace(new RegExp(`href="/?${asset.replaceAll('.','\\.')}(?:\\?v=[^"]*)?"`,'g'),`href="/${asset}?v=${hash}"`);
    }
    await writeFile(new URL('../'+name,import.meta.url),html);
  }
  console.log(`Installed ${results.reduce((n,{files})=>n+files.length,0)} self-hosted WOFF2 files for ${results.map(({family})=>family).join(', ')} with OFL licenses. Rebuild Storybook; review before FTP.`);
} catch(error) {
  console.error(`Font installation failed: ${error.message}`);
  process.exitCode=1;
}
