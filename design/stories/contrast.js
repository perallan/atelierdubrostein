function luminance(hex) {
  const rgb = hex.replace('#','').match(/../g).map(v=>parseInt(v,16)/255)
    .map(v=>v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
export function contrast(a,b) {
  const first=luminance(a), second=luminance(b);
  return (Math.max(first,second)+.05)/(Math.min(first,second)+.05);
}
