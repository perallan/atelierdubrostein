// Small documentation utility, deliberately outside *.stories.js exports.
export function codeExample(label,source) {
  const section=document.createElement('section');
  section.className='foundation-code';
  const heading=document.createElement('h3');heading.textContent=label;
  const pre=document.createElement('pre');
  const code=document.createElement('code');code.textContent=source;
  pre.append(code);
  const button=document.createElement('button');
  button.type='button';button.className='button secondary';button.textContent='Kopier kode';
  const status=document.createElement('p');status.className='small';status.setAttribute('role','status');
  button.addEventListener('click',async()=> {
    try {
      await navigator.clipboard.writeText(source);
      status.textContent='Koden er kopiert.';
    } catch {
      const selection=window.getSelection();
      const range=document.createRange();range.selectNodeContents(code);
      selection.removeAllRanges();selection.addRange(range);
      status.textContent='Automatisk kopiering er ikke tilgjengelig. Koden er markert; bruk vanlig kopieringskommando.';
    }
  });
  section.append(heading,pre,button,status);
  return section;
}
