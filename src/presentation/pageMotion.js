import { motionPresets } from '../animations/motionPresets.js';
import { getPreferences } from './preferences.js';
let tracks=[];
let exitLayer=null;
export function clearPageMotion(){tracks.forEach(a=>a.cancel());tracks=[];exitLayer?.remove();exitLayer=null;}
export function exitPage(root){
  if(!getPreferences().motion||!root.firstElementChild)return;
  const veil=document.createElement('div');veil.className='page-exit-wipe';veil.setAttribute('aria-hidden','true');document.body.append(veil);exitLayer=veil;
  const animation=veil.animate([{opacity:0,transform:'translateX(-110%) skewX(-12deg)'},{opacity:.7,offset:.35},{opacity:0,transform:'translateX(110%) skewX(-12deg)'}],{duration:620,easing:'cubic-bezier(.65,0,.25,1)'});
  animation.onfinish=()=>{veil.remove();if(exitLayer===veil)exitLayer=null;};
}
export function enterPage(root,name){
  if(!getPreferences().motion||name==='draft')return;
  const elements=[...root.querySelectorAll('[data-reveal]')];
  (elements.length?elements:[root.firstElementChild]).filter(Boolean).slice(0,12).forEach((el,i)=>{
    const preset=motionPresets[name==='result'?'dramatic':'normal'];
    const a=el.animate([{opacity:0,transform:`translateY(${name==='result'?26:14}px)`},{opacity:1,transform:'translateY(0)'}],{duration:preset.duration,easing:preset.easing,delay:i*45,fill:'backwards'});
    tracks.push(a);a.onfinish=()=>{tracks=tracks.filter(t=>t!==a);a.cancel();};
  });
}
