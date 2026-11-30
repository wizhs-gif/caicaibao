import { ParticleSystem } from './particleSystem.js';
import { easeOut,timing } from './animationPresets.js';
import { getPreferences } from '../presentation/preferences.js';
import { motionPresets } from './motionPresets.js';

/** All WAAPI animations stay paused and are sampled from one controllable visual clock. */
export class EffectManager {
  constructor(stage) {
    this.stage=stage; this.layer=stage.querySelector('.effect-layer'); this.camera=stage.querySelector('.world-camera');
    this.canvas=stage.querySelector('canvas'); this.particles=new ParticleSystem(this.canvas,window.innerWidth<680?60:120);
    this.time=0; this.speed=1; this.paused=false; this.freeze=0; this.tracks=new Set(); this.jobs=[]; this.keyed=new Map();
    this.reduced=!getPreferences().motion; this.focusUntil=0; this.shakeUntil=0; this.numberLanes=new Map();
    this.observer=new ResizeObserver(()=>this.resize()); this.observer.observe(stage); this.resize();
  }
  resize(){
    const width=this.stage.clientWidth,height=this.stage.clientHeight;
    if(this.width&&(this.width!==width||this.height!==height))this.clear(true);
    this.width=width;this.height=height;this.particles.limit=width<680?60:120;this.particles.resize(width,height);
  }
  animate(element,frames,{duration=300,delay=0,key=null,loop=false,cleanup=null,essential=false,easing=null}={}) {
    if(!element)return;
    if(this.reduced&&!essential){cleanup?.();return;}
    if(key)this.cancel(key);
    if(this.tracks.size>=85&&!loop){cleanup?.();return;}
    const animation=element.animate(frames,{duration,fill:'both',easing:easing||(duration<=260?motionPresets.impact.easing:easeOut),iterations:loop?Infinity:1});
    animation.pause(); animation.currentTime=0;
    const track={animation,start:this.time+delay,duration,loop,key,cleanup}; this.tracks.add(track); if(key)this.keyed.set(key,track);
    return track;
  }
  cancel(key){const t=this.keyed.get(key);if(t){t.animation.cancel();t.cleanup?.();this.tracks.delete(t);this.keyed.delete(key);}this.jobs=this.jobs.filter(j=>j.key!==key);}
  later(callback,delay,key=null){if(key)this.jobs=this.jobs.filter(j=>j.key!==key);if(this.jobs.length<80)this.jobs.push({at:this.time+delay,callback,key});}
  update(realMs) {
    if(this.paused)return;
    const dt=Math.max(0,Math.min(100,realMs))*this.speed;
    const held=Math.min(this.freeze,dt);this.freeze-=held;const step=dt-held;this.time+=step;
    const ready=this.jobs.filter(j=>j.at<=this.time);this.jobs=this.jobs.filter(j=>j.at>this.time);for(const j of ready)j.callback();
    for(const t of [...this.tracks]){
      const age=Math.max(0,this.time-t.start);t.animation.currentTime=age;
      if(!t.loop&&age>=t.duration){t.animation.cancel();t.cleanup?.();this.tracks.delete(t);if(t.key&&this.keyed.get(t.key)===t)this.keyed.delete(t.key);}
    }
    this.particles.update(step);
  }
  point(element){
    if(!element)return{x:this.width/2,y:this.height/2};
    // Logical formation anchors are unaffected by camera zoom, recoil or CSS transforms.
    return {x:parseFloat(element.style.getPropertyValue('--x'))/100*this.width,y:parseFloat(element.style.getPropertyValue('--y'))/100*this.height};
  }
  node(className,position,color='#fff',text='') {
    if(this.layer.childElementCount>=42)return null;
    const node=document.createElement('div');node.className=className;node.style.left=`${position.x}px`;node.style.top=`${position.y}px`;node.style.setProperty('--fx',color);node.textContent=text;this.layer.append(node);return node;
  }
  playEffect(type,position,options={}) {
    if(this.reduced)return;
    const {color='#e3f8b0',critical=false,seed=1}=options;
    if(this.motif(type,position,options))return;
    if(type==='slash'){
      const n=this.node('fx-slash',position,color);if(!n)return;
      n.innerHTML='<svg viewBox="0 0 180 100" aria-hidden="true"><path d="M8 87 Q90 5 173 12 Q95 30 36 95Z" fill="currentColor"/><path d="M25 96 Q95 40 177 34" fill="none" stroke="white" stroke-width="3"/></svg>';
      this.animate(n,[{opacity:0,transform:'translate(-50%,-50%) rotate(-34deg) scale(.3)',easing:'cubic-bezier(.1,.9,.2,1)'},{opacity:1,offset:.24,transform:'translate(-50%,-50%) rotate(-10deg) scale(1)'},{opacity:.9,offset:.48,transform:'translate(-50%,-50%) rotate(-4deg) scale(1.08)'},{opacity:0,transform:'translate(-50%,-50%) rotate(12deg) scale(1.35)'}],{duration:480,easing:'linear',cleanup:()=>n.remove()});
    } else if(['impact','ultimate','combo','rift','music','drunken'].includes(type)) {
      const big=['ultimate','combo'].includes(type), n=this.node(`fx-ring ${big?'fx-ring-large':''}`,position,color);
      if(n)this.animate(n,[{opacity:0,transform:'translate(-50%,-50%) scale(.15)'},{opacity:1,offset:.1},{opacity:.75,offset:.4},{opacity:0,transform:`translate(-50%,-50%) scale(${big?4:critical?1.9:1.25})`}],{duration:big?1050:480,cleanup:()=>n.remove()});
      this.particles.burst(position,color,big?32:critical?20:8,seed,type==='music'?'music':'spark');
      if(type==='impact'){
        const hit=this.node('fx-impact-core',position,color);
        if(hit){hit.innerHTML='<svg viewBox="0 0 100 100"><path d="M50 0 57 37 89 12 64 45 100 50 64 57 86 89 56 65 50 100 43 65 11 88 35 56 0 50 36 43 12 13 44 37Z" fill="currentColor"/><circle cx="50" cy="50" r="10" fill="white"/></svg>';this.animate(hit,[{opacity:1,transform:'translate(-50%,-50%) scale(.25)'},{opacity:.95,offset:.2,transform:`translate(-50%,-50%) scale(${critical?1.4:1})`},{opacity:0,transform:'translate(-50%,-50%) scale(.7)'}],{duration:350,cleanup:()=>hit.remove()});}
      }
      if(big){
        const flash=this.node('fx-screen-flash',{x:0,y:0},color);if(flash)this.animate(flash,[{opacity:0},{opacity:.3,offset:.12},{opacity:.08,offset:.4},{opacity:0}],{duration:680,cleanup:()=>flash.remove()});
        const rays=this.node('fx-speed-rays',position,color);if(rays)this.animate(rays,[{opacity:0,transform:'translate(-50%,-50%) scale(.6)'},{opacity:.55,offset:.2},{opacity:0,transform:'translate(-50%,-50%) scale(1.45)'}],{duration:900,cleanup:()=>rays.remove()});
        this.later(()=>{const second=this.node('fx-ring fx-ring-large fx-ring-secondary',position,color);if(second)this.animate(second,[{opacity:.7,transform:'translate(-50%,-50%) scale(.4)'},{opacity:0,transform:'translate(-50%,-50%) scale(3.6)'}],{duration:900,cleanup:()=>second.remove()});},150);
      }
    }
  }
  motif(type,position,{color='#e3f8b0',large=false}={}) {
    const shapes={
      flame:'<path d="M0-92C29-55 11-42 34-21L48-52C89 5 69 76 0 89-65 74-87 13-48-25L-29 4C-45-39-8-55 0-92Z" fill="currentColor" fill-opacity=".7"/><path d="M2-29C29 7 51 48 0 70-39 49-21 18 2-29Z" fill="#ffe4a1"/><path d="M-87 56Q-7 104 85 31M-82 72Q12 114 93 46"/>',
      domain:'<circle r="83" fill="#020614" fill-opacity=".94"/><circle r="76"/><circle r="62" stroke-dasharray="2 8"/><ellipse rx="82" ry="28"/><ellipse rx="28" ry="82"/><path d="M-95 0H95M0-95V95"/><circle r="11" fill="white"/>',
      orb:'<circle r="34" fill="currentColor" fill-opacity=".3"/><circle r="24" fill="white" fill-opacity=".8"/><ellipse rx="76" ry="30"/><ellipse rx="76" ry="30" transform="rotate(60)"/><ellipse rx="76" ry="30" transform="rotate(-60)"/><circle cx="76" r="9" fill="currentColor"/><circle cx="-38" cy="66" r="9" fill="currentColor"/><circle cx="-38" cy="-66" r="9" fill="currentColor"/>',
      music:'<path d="M-55 32V-38L-13-48V20M20 48V-23L62-34V36"/><path d="M-55-25-13-35M20-10 62-21"/><ellipse cx="-64" cy="34" rx="11" ry="8" fill="currentColor"/><ellipse cx="-22" cy="22" rx="11" ry="8" fill="currentColor"/><ellipse cx="11" cy="50" rx="11" ry="8" fill="currentColor"/><ellipse cx="53" cy="38" rx="11" ry="8" fill="currentColor"/><path d="M-87-14Q-98 5-87 24M83-14Q98 5 83 24"/>',
      explosion:'<path d="m0-90 18 49 43-35-18 52 54-3-42 36 40 36-55-8 4 54-35-40-28 44-2-54-53 17 34-43-49-27 53-6-22-50 43 31Z" fill="currentColor"/><circle r="32" fill="#fff2c0"/><circle r="15" fill="white"/>',
      star:'<path d="m0-80 23 49 54 8-39 38 9 55-47-26-47 26 9-55-39-38 54-8Z" fill="currentColor"/><path d="M-12-3v14M12-3v14" stroke="#2c254d" stroke-width="5"/>',
      solar:'<circle r="36" fill="currentColor" fill-opacity=".65"/><circle r="48"/><path d="M0-88v25M0 63v25M-88 0h25M63 0h25M-62-62l18 18M44 44l18 18M-62 62l18-18M44-44l18-18" stroke-width="9"/>',
      portal:'<ellipse rx="48" ry="82" fill="#081c34" fill-opacity=".8"/><ellipse rx="37" ry="67" stroke-dasharray="9 5"/><path d="m-17 1 27-24v16h31v17H10v16Z" fill="currentColor"/>',
      rift:'<path d="m38-91-52 67 30-5-50 63 30-8-34 65 58-71-31 5 52-65-32 5Z" fill="currentColor"/><path d="M-37-65-64-20-48 4M50 27 66 49 46 76"/>',
      laser:'<path d="M-95 0H95" stroke-width="23"/><path d="M-95 0H95" stroke="white" stroke-width="8"/><path d="m55-27 35 27-35 27M-55-27-35 0-55 27"/>',
      barrage:'<path d="M-90-39H60M-70 0H87M-90 39H60" stroke-width="9"/><path d="m49-51 24 12-24 12M77-12 23 12-23 12M49 27l24 12-24 12" fill="white"/>',
      drunken:'<path d="M-23-62v22l-20 18v78q43 21 86 0v-78L23-40v-22Z" fill="currentColor" fill-opacity=".35"/><path d="M-26-62H26M-43 9Q0-9 43 9M-13-17Q6-28 0-44"/><path d="M-72-21q-18-18 0-36M71 3q18-18 0-36"/>',
      chase:'<path d="M-88-38H-24M-98 0H-42M-88 38H-24M-13-56 49 0-13 56M30-56 91 0 30 56" stroke-width="10"/>',
      race:'<path d="M-68 78V-75M-66-69Q-22-91 20-67T85-66V0Q45 21 10-2T-66 2Z"/><path d="M-40-74v70M-10-74v70M20-64v70M50-59v70M-65-38Q-20-60 21-37T84-36"/><path d="M-93 28h45M-94 48h30"/>',
      market:'<path d="M-67 76V-77h134V76l-17-10-17 10-17-10-16 10-17-10-16 10-17-10Z" fill="#09241c" fill-opacity=".7"/><path d="M-45-35H44M-45-13H22M-45 40l27-27 23 12 38-43"/><path d="M26-18h17V0"/>',
      support:'<circle r="63"/><path d="M-13-38h26v25h25v26H13v25h-26V13h-25v-26h25Z" fill="currentColor"/>',
    };
    if(!shapes[type])return false;
    const n=this.node(`fx-motif fx-motif-${type} ${large?'fx-motif-large':''}`,position,color);if(!n)return true;
    n.innerHTML=`<svg viewBox="-105 -105 210 210" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${shapes[type]}</svg>`;
    const scale=large?1.45:1,duration=large?1180:700,turn=['domain','orb','portal'].includes(type)?120:type==='star'?25:0;
    this.animate(n,[{opacity:0,transform:'translate(-50%,-50%) scale(.3) rotate(-15deg)'},{opacity:.95,offset:.2,transform:`translate(-50%,-50%) scale(${scale}) rotate(0deg)`},{opacity:.85,offset:.65,transform:`translate(-50%,-50%) scale(${scale*1.08}) rotate(${turn*.65}deg)`},{opacity:0,transform:`translate(-50%,-50%) scale(${scale*1.45}) rotate(${turn}deg)`}],{duration,easing:'linear',cleanup:()=>n.remove()});
    this.particles.burst(position,color,large?24:8,1,type==='music'?'music':'spark');
    return true;
  }
  projectile(from,to,color,{type='orb',duration=timing.attackHit,delay=0}={}) {
    if(this.reduced)return;
    const n=this.node(`fx-projectile fx-projectile-${type}`,from,color);if(!n)return;
    n.textContent=type==='music'?'♪':type==='star'?'★':'';
    const dx=to.x-from.x,dy=to.y-from.y;
    this.animate(n,[{opacity:0,transform:'translate(-50%,-50%) scale(.5)'},{opacity:1,offset:.12},{opacity:1,offset:.85,transform:`translate(calc(-50% + ${dx*.85}px),calc(-50% + ${dy*.85}px)) scale(1)`},{opacity:0,transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.4)`}],{duration,delay,easing:'linear',cleanup:()=>n.remove()});
  }
  label(position,text,color='#e3f8b0') {
    const n=this.node('fx-ability-label',{x:position.x,y:position.y-76},color,text);if(!n)return;
    this.animate(n,[{opacity:0,transform:'translate(-50%,5px)'},{opacity:1,offset:.15,transform:'translate(-50%,0)'},{opacity:1,offset:.7},{opacity:0,transform:'translate(-50%,-16px)'}],{duration:1000,essential:true,cleanup:()=>n.remove()});
  }
  charge(position,color,duration=timing.ultimateHit){
    if(this.reduced)return;
    const n=this.node('fx-charge',position,color);if(!n)return;
    n.innerHTML='<i></i><i></i><i></i><b></b>';
    this.animate(n,[{opacity:0,transform:'translate(-50%,-50%) scale(1.4) rotate(-35deg)'},{opacity:.85,offset:.22},{opacity:1,offset:.8,transform:'translate(-50%,-50%) scale(.55) rotate(40deg)'},{opacity:0,transform:'translate(-50%,-50%) scale(.25) rotate(65deg)'}],{duration,easing:'cubic-bezier(.5,0,.6,1)',cleanup:()=>n.remove()});
  }
  cutin(source,name,color,duration=timing.ultimate){
    if(this.reduced)return;
    const n=this.node('fx-character-cutin',{x:this.width*.5,y:this.height*.47},color);if(!n)return;
    this.stage.append(n);
    if(source){const img=document.createElement('img');img.src=source;img.alt='';n.append(img);}else{const mark=document.createElement('b');mark.textContent=name;n.append(mark);}
    this.animate(n,[{opacity:0,transform:'translate(-58%,-50%) scale(.8)'},{opacity:1,offset:.2,transform:'translate(-50%,-50%) scale(1)'},{opacity:1,offset:.58,transform:'translate(-50%,-50%) scale(1.04)'},{opacity:0,offset:.82,transform:'translate(-44%,-50%) scale(1.13)'},{opacity:0,transform:'translate(-44%,-50%) scale(1.13)'}],{duration,key:'cutin',easing:'linear',cleanup:()=>n.remove()});
  }
  trail(from,to,color) {
    if(this.reduced)return;
    const n=this.node('fx-trail',from,color);if(!n)return;
    const dx=to.x-from.x,dy=to.y-from.y,angle=Math.atan2(dy,dx)*180/Math.PI;
    n.style.width=`${Math.hypot(dx,dy)}px`;
    this.animate(n,[{opacity:.85,transform:`rotate(${angle}deg) scaleX(.05)`},{opacity:.7,offset:.35,transform:`rotate(${angle}deg) scaleX(1)`},{opacity:0,transform:`rotate(${angle}deg) scaleX(1)`}],{duration:520,cleanup:()=>n.remove()});
  }
  shake(strength=5) {
    if(this.time<this.shakeUntil||this.reduced)return;this.shakeUntil=this.time+280;
    this.animate(this.stage.querySelector('.world-shake'),[{transform:'translate(0)'},{transform:`translate(${strength}px,-2px)`},{transform:`translate(${-strength*.65}px,2px)`},{transform:'translate(0)'}],{duration:240,key:'shake'});
  }
  number(position,amount,{heal=false,critical=false}={}) {
    const key=`${Math.round(position.x/20)}:${Math.round(position.y/20)}`;
    const lane=this.numberLanes.get(key)||0;this.numberLanes.set(key,(lane+1)%3);
    position={x:Math.max(60,Math.min(this.width-60,position.x+(lane-1)*48)),y:Math.max(60,position.y-lane*20)};
    const n=this.node(`fx-number ${heal?'heal':''} ${critical?'critical':''}`,position,heal?'#a6f4be':'#fff',`${critical?'暴击 ':''}${heal?'+':'−'}${Math.round(amount)}`);if(!n)return;
    this.animate(n,[{opacity:0,transform:'translate(-50%,0) scale(.7)'},{opacity:1,offset:.14,transform:`translate(-50%,-18px) scale(${critical?1.3:1.08})`},{opacity:1,offset:.33,transform:'translate(-50%,-22px) scale(1)'},{opacity:1,offset:.7,transform:'translate(-50%,-34px) scale(1)'},{opacity:0,transform:'translate(-50%,-65px) scale(.95)'}],{duration:1100,easing:'linear',essential:true,cleanup:()=>n.remove()});
  }
  focus(position,color,duration=1450) {
    if(this.reduced)return;
    this.focusUntil=this.time+duration;
    this.camera.style.transformOrigin=`${position.x}px ${position.y}px`;
    this.animate(this.camera,[{transform:'scale(1)',easing:'cubic-bezier(.4,0,.2,1)'},{transform:'scale(1.07)',offset:.28},{transform:'scale(1.07)',offset:.62,easing:'cubic-bezier(.22,1,.36,1)'},{transform:'scale(1)'}],{duration,key:'camera',easing:'linear'});
    const shade=this.stage.querySelector('.focus-shade');shade.style.setProperty('--fx',color);
    shade.style.background=`radial-gradient(ellipse at ${position.x/this.width*100}% ${position.y/this.height*100}%,transparent 8%,#040c14d9 65%)`;
    this.animate(shade,[{opacity:0},{opacity:.82,offset:.18},{opacity:.82,offset:.65},{opacity:0}],{duration,key:'shade'});
  }
  banner(title,subtitle,kind='ultimate',portraits=[]) {
    const box=this.stage.querySelector('.highlight-banner'); box.replaceChildren();box.className=`highlight-banner ${kind}`;
    const label=document.createElement('span');label.textContent=subtitle;
    const heading=document.createElement('strong');heading.textContent=title;
    const cast=document.createElement('div');cast.className='highlight-portraits';
    for(const source of portraits){const img=document.createElement('img');img.src=source;img.alt='';cast.append(img);}
    box.append(cast,label,heading);
    this.animate(box,[{opacity:0,transform:'translate(-50%,20px) scale(.94)'},{opacity:1,offset:.18,transform:'translate(-50%,0) scale(1)'},{opacity:1,offset:.8,transform:'translate(-50%,0) scale(1)'},{opacity:0,transform:'translate(-50%,-12px) scale(1)'}],{duration:kind==='combo'?timing.combo:timing.ultimate,key:'banner',essential:true,easing:'linear'});
  }
  clear(keepIdle=false){for(const t of [...this.tracks]){if(keepIdle&&t.loop)continue;t.animation.cancel();t.cleanup?.();this.tracks.delete(t);if(t.key)this.keyed.delete(t.key);}this.jobs=[];this.numberLanes.clear();this.layer.replaceChildren();this.particles.clear();this.freeze=0;this.focusUntil=0;}
  destroy(){this.clear();this.observer.disconnect();}
}
