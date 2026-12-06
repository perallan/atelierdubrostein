import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source=readFileSync(new URL('../leave.js',import.meta.url),'utf8');
class Target {
  listeners=new Map();
  addEventListener(name,callback,options) {
    const handlers=this.listeners.get(name)||[];
    handlers.push({callback,options});this.listeners.set(name,handlers);
  }
  emit(name,props={}) {
    const event={defaultPrevented:false,preventDefault(){this.defaultPrevented=true;},...props};
    for(const {callback} of this.listeners.get(name)||[]) callback(event);
    return event;
  }
}
class Element extends Target {
  className=''; children=[]; attrs=new Map();
  classList={
    contains:name=>this.className.split(' ').includes(name),
    add:(...names)=>{this.className=[...new Set([...this.className.split(' '),...names])].join(' ');},
    remove:(...names)=>{this.className=this.className.split(' ').filter(name=>!names.includes(name)).join(' ');},
  };
  setAttribute(name,value){this.attrs.set(name,value);}
  append(...nodes){this.children.push(...nodes);}
}
function setup({native=true,reduced=false}={}) {
  const window=new Target(),document=new Target(),media=new Target();
  media.matches=reduced;
  document.body=new Element();
  document.createElement=()=>new Element();
  document.querySelector=()=>({innerHTML:'ATELIER DU<br>BROSTEIN.'});
  window.navigation=native?new Target():undefined;
  const timers=new Map();let id=0;
  runInNewContext(source,{window,document,location:new URL('https://atelierdubrostein.no/jersey-01/'),
    URL,URLSearchParams,matchMedia:()=>media,setTimeout:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},
    clearTimeout:id=>timers.delete(id)});
  const overlay=document.body.children[0];
  const active=()=>overlay.classList.contains('is-active');
  function click(href,props={}) {
    const {target='',download=false,...eventProps}=props;
    const link={href:new URL(href,'https://atelierdubrostein.no/jersey-01/').href,target,hasAttribute:name=>name==='download'&&download};
    return document.emit('click',{button:0,target:{closest:()=>link},...eventProps});
  }
  return {window,document,overlay,active,media,timers,click};
}
test('bookmark/address-bar fallback is passive and does not cancel navigation',()=>{
  const env=setup({native:false});
  const event=env.window.emit('beforeunload');
  assert(env.active());assert.equal(event.defaultPrevented,false);
  assert.equal(event.returnValue,undefined);
  assert.equal(env.window.listeners.get('beforeunload')[0].options.passive,true);
});
test('known internal links and protocol handoffs do not trigger fallback',()=>{
  for(const href of ['/products/','mailto:atelier@atelierdubrostein.no']) {
    const env=setup();env.click(href);env.window.emit('beforeunload');assert(!env.active(),href);
  }
});
test('native reload and internal destinations are suppressed',()=>{
  for(const [navigationType,url] of [['reload','https://atelierdubrostein.no/jersey-01/'],['push','https://atelierdubrostein.no/bib-01/']]) {
    const env=setup();env.window.navigation.emit('navigate',{navigationType,destination:{sameDocument:false,url}});
    env.window.emit('beforeunload');assert(!env.active());
  }
});
test('outbound link and native departure share the effect; abort clears it',()=>{
  const env=setup();env.click('https://www.instagram.com/');assert(env.active());
  const controller=new AbortController();
  env.window.navigation.emit('navigate',{destination:{sameDocument:false,url:'https://www.strava.com/dashboard'},signal:controller.signal});
  env.window.emit('beforeunload');assert(env.active());controller.abort();assert(!env.active());
});
test('pagehide retains the outgoing frame; pageshow resets history restoration',()=>{
  const env=setup();env.window.emit('beforeunload');assert(env.active());
  env.window.emit('pagehide',{persisted:true});assert(env.active());
  env.window.emit('pageshow',{persisted:true});assert(!env.active());
});
test('new-tab, modified, download and prevented clicks are untouched',()=>{
  for(const props of [{target:'_blank'},{ctrlKey:true},{metaKey:true},{shiftKey:true},{download:true},{defaultPrevented:true}]) {
    const env=setup();env.click('https://www.strava.com/',props);assert(!env.active());
  }
});
test('same-origin form submission suppresses fallback; prevented submissions add no hint',()=>{
  const env=setup();env.document.emit('submit',{target:{action:'https://atelierdubrostein.no/api/feedback'}});
  env.window.emit('beforeunload');assert(!env.active());
  const prevented=setup();prevented.document.emit('submit',{defaultPrevented:true});
  prevented.window.emit('beforeunload');assert(prevented.active());
});
test('reduced motion and already cancelled departures do not show an effect',()=>{
  const env=setup({reduced:true});env.window.emit('beforeunload');assert(!env.active());
  const cancelled=setup();cancelled.window.emit('beforeunload',{defaultPrevented:true});assert(!cancelled.active());
});
test('slow bookmark and outbound destinations retain the completed overlay after all hint timers expire',()=>{
  for(const useClick of [false,true]) {
    const env=setup();
    if(useClick) env.click('https://www.strava.com/dashboard');
    env.window.emit('beforeunload');assert(env.active());
    for(const {fn} of [...env.timers.values()]) fn();
    assert(env.active(),'Elapsed time must not reveal ADB while destination loads');
  }
});
test('a real navigation error resets the overlay',()=>{
  const env=setup();env.window.emit('beforeunload');assert(env.active());
  env.window.navigation.emit('navigateerror');assert(!env.active());
});
test('Escape or renewed interaction recovers from a stopped browser-UI departure',()=>{
  for(const [event,props] of [['keydown',{key:'Escape'}],['pointerdown',{}]]) {
    const env=setup();env.window.emit('beforeunload');assert(env.active());
    env.document.emit(event,props);assert(!env.active());
  }
});
