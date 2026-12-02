import { heroMarkup, draftArt } from '../ui/draftBroadcast.js';
import { characterById } from '../data/characters.js';
import { ParticleSystem } from './particleSystem.js';

/** Owns every transient BP animation; draft data never waits on animation.finished. */
export class DraftAnimator {
  constructor(root) {
    this.root=root;this.tracks=new Set();this.enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.heroId=null;this.paused=false;this.sound=false;this.audio=null;this.lastSound=0;
    this.arena=root.querySelector('.draft-arena');
    this.particles=new ParticleSystem(root.querySelector('canvas'),64);
    this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(this.arena);
    this.resize();this.root.classList.toggle('motion-off',!this.enabled);
  }
  resize(){this.particles.resize(this.arena.clientWidth,this.arena.clientHeight);this.particles.clear();}
  animate(node,frames,options={},cleanup=()=>{}) {
    if(!node||!this.enabled){cleanup();return;}
    const a=node.animate(frames,{duration:480,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)',...options});
    const track={a,cleanup};this.tracks.add(track);if(this.paused)a.pause();
    a.onfinish=()=>{this.tracks.delete(track);cleanup();};
  }
  showCharacter(id,full=false) {
    if(!id)return;
    if(id===this.heroId){
      if(full&&this.root.querySelector('.draft-hero-layer:last-child')?.dataset.ready==='true')this.animate(this.root.querySelector('.draft-hero-layer:last-child .draft-hero-art'),[{opacity:.65,transform:'translateX(22px) scale(.96)'},{opacity:1,transform:'translateX(0) scale(1)'}],{duration:700});
      return;
    }
    this.heroId=id;const host=this.root.querySelector('#draft-hero');
    for(const track of [...this.tracks])if(track.a.effect?.target?.closest?.('#draft-hero')){track.a.cancel();track.cleanup();this.tracks.delete(track);}
    const old=[...host.children].reverse().find(node=>node.dataset.ready==='true');
    for(const node of [...host.children])if(node!==old)node.remove();
    host.insertAdjacentHTML('beforeend',heroMarkup(id,full));const next=host.lastElementChild;
    this.root.style.setProperty('--hero-color',characterById[id].color);
    if(old)old.querySelector('.draft-hero-copy').style.opacity='0';
    const art=next.querySelector('.draft-hero-art'),image=art.querySelector('img');
    art.style.opacity='0';
    const reveal=()=>{
      if(!next.isConnected||this.heroId!==id)return;
      next.dataset.ready='true';
      if(old)this.animate(old,[{opacity:1},{opacity:0}],{duration:full?400:220},()=>old.remove());
      this.animate(art,[{opacity:0},{opacity:1}],{duration:full?700:360},()=>{art.style.opacity='';});
    };
    if(image&&!image.complete){image.addEventListener('load',reveal,{once:true});image.addEventListener('error',reveal,{once:true});}
    else reveal();
  }
  phase(team,type){
    this.root.dataset.team=team;this.root.dataset.phase=type;
    this.animate(this.root.querySelector('.draft-phase-title'),[{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:500});
    this.beep('phase');
  }
  commit(entry,slotIndex) {
    this.showCharacter(entry.id,true);
    const art=this.root.querySelector('.draft-hero-layer:last-child .draft-hero-art');
    const stamp=this.root.querySelector('.draft-stamp');
    stamp.textContent=entry.type==='ban'?'BANNED':'LOCKED IN';stamp.className=`draft-stamp ${entry.type}`;
    this.animate(stamp,[{opacity:0,transform:'translate(-50%,-50%) scale(1.6) rotate(-8deg)'},{opacity:1,offset:.22,transform:'translate(-50%,-50%) scale(.96) rotate(-8deg)'},{opacity:1,offset:.32,transform:'translate(-50%,-50%) scale(1) rotate(-8deg)'},{opacity:1,offset:.8},{opacity:0,transform:'translate(-50%,-50%) scale(1.05) rotate(-8deg)'}],{duration:1350,delay:200,easing:'linear'});
    if(entry.type==='ban'){
      this.animate(art,[{filter:'grayscale(0)',transform:'scale(1)'},{filter:'grayscale(0) brightness(1.3)',offset:.2,transform:'scale(1.06)'},{filter:'grayscale(1) brightness(.3)',offset:.4,transform:'translateX(-10px) scale(1.03)'},{filter:'grayscale(1) brightness(.35)',offset:.8,transform:'translateX(0)'},{filter:'grayscale(1) brightness(.65)',transform:'translateX(0)'}],{duration:1550,easing:'linear'});
      this.animate(this.root.querySelector('.draft-ban-slash'),[{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,offset:.25,clipPath:'inset(0 0 0 0)'},{opacity:1,offset:.75},{opacity:0}],{duration:1200,delay:200});
    }else{
      this.animate(art,[{transform:'scale(1)'},{transform:'scale(.96)',offset:.2},{filter:'brightness(1.6)',transform:'scale(1.1)',offset:.38},{filter:'brightness(1.15)',transform:'scale(1.06)',offset:.7},{filter:'brightness(1)',transform:'scale(1)'}],{duration:1500,easing:'linear'});
      this.particles.burst({x:this.arena.clientWidth*.5,y:this.arena.clientHeight*.55},'#ead19a',40,slotIndex+1);
      if(this.enabled){const ring=document.createElement('div');ring.className='draft-lock-wave';this.root.querySelector('.draft-flight-layer').append(ring);this.animate(ring,[{opacity:0,transform:'translate(-50%,-50%) scale(.2)'},{opacity:.9,offset:.2},{opacity:0,transform:'translate(-50%,-50%) scale(2.5)'}],{duration:1300,delay:300},()=>ring.remove());}
    }
    const target=this.root.querySelector(`#draft-${entry.type==='ban'?'ban':'slot'}-${entry.team}-${slotIndex}`);
    this.fly(entry.id,art,target,entry.type);
    this.beep(entry.type);
  }
  fly(id,from,to,type) {
    if(!this.enabled||!from||!to)return;
    const rootBox=this.arena.getBoundingClientRect(),a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
    const n=document.createElement('div');n.className=`draft-flying-portrait ${type}`;n.innerHTML=draftArt(id);
    const x=a.x+a.width/2-rootBox.x-28,y=a.y+a.height/2-rootBox.y-32;
    n.style.left=`${x}px`;n.style.top=`${y}px`;this.root.querySelector('.draft-flight-layer').append(n);
    this.animate(n,[{opacity:0,transform:'translate(0) scale(1.7)'},{opacity:1,offset:.12},{opacity:1,offset:.8,transform:`translate(${b.x+b.width/2-rootBox.x-x-28}px,${b.y+b.height/2-rootBox.y-y-32}px) scale(.8)`},{opacity:0,transform:`translate(${b.x+b.width/2-rootBox.x-x-28}px,${b.y+b.height/2-rootBox.y-y-32}px) scale(.65)`}],{duration:850,delay:700,fill:'backwards',easing:'cubic-bezier(.65,0,.2,1)'},()=>n.remove());
    this.animate(to,[{boxShadow:'inset 0 0 0 1px transparent'},{boxShadow:'inset 0 0 0 2px #efd599',offset:.7},{boxShadow:'inset 0 0 0 1px transparent'}],{duration:1600});
  }
  setEnabled(value){this.enabled=value;this.root.classList.toggle('motion-off',!value);if(!value)this.clear();}
  pause(value){this.paused=value;this.root.classList.toggle('draft-paused',value);for(const {a} of this.tracks)value?a.pause():a.play();}
  update(ms){if(!this.paused)this.particles.update(this.enabled?Math.min(ms,100):0);}
  async enableSound(value){
    this.sound=value;
    if(!value){await this.audio?.suspend();return;}
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){this.sound=false;return;}
    this.audio ||= new Audio();await this.audio.resume();this.beep('pick');
  }
  beep(kind){
    if(!this.sound||!this.audio||this.audio.state!=='running')return;
    const now=this.audio.currentTime;if(kind==='hover'&&now-this.lastSound<.11)return;this.lastSound=now;
    const patterns={hover:[520,650,.045],pick:[330,780,.22],ban:[140,55,.25],tick:[880,660,.08],phase:[220,330,.12],complete:[440,880,.5]};
    const [start,end,duration]=patterns[kind]||patterns.hover;
    const osc=this.audio.createOscillator(),gain=this.audio.createGain();osc.type=kind==='ban'?'triangle':'sine';
    osc.frequency.setValueAtTime(start,now);osc.frequency.exponentialRampToValueAtTime(end,now+duration);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.045,now+.01);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(gain);gain.connect(this.audio.destination);osc.start(now);osc.stop(now+duration+.02);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  clear(){for(const {a,cleanup} of this.tracks){a.cancel();cleanup();}this.tracks.clear();this.particles.clear();}
  destroy(){this.clear();this.observer.disconnect();this.audio?.close();}
}
