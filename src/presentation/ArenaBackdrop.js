import { getPreferences } from './preferences.js';

/** A fixed 32-particle set, capped at 30 fps; never participates in battle playback. */
export class ArenaBackdrop {
  constructor(){
    this.canvas=document.createElement('canvas');this.canvas.className='arena-backdrop';this.canvas.setAttribute('aria-hidden','true');document.body.prepend(this.canvas);this.ctx=this.canvas.getContext('2d');this.page='lobby';this.frame=0;this.last=0;this.time=0;
    this.particles=Array.from({length:32},(_,i)=>({x:((i*137)%997)/997,y:((i*271)%991)/991,r:i%3===0?1.5:.7,s:.005+(i%5)*.002}));
    this.resize=()=>{this.w=innerWidth;this.h=innerHeight;const d=Math.min(devicePixelRatio||1,1.5);this.canvas.width=this.w*d;this.canvas.height=this.h*d;this.ctx.setTransform(d,0,0,d,0,0);this.draw();};
    window.addEventListener('resize',this.resize);document.addEventListener('visibilitychange',()=>this.refresh());window.addEventListener('presentationchange',()=>this.refresh());this.resize();this.refresh();
  }
  setPage(page){this.page=page;this.refresh();}
  refresh(){cancelAnimationFrame(this.frame);this.frame=0;this.last=0;this.draw();const p=getPreferences();if(!document.hidden&&p.motion&&p.ambient&&!['battle'].includes(this.page))this.frame=requestAnimationFrame(t=>this.loop(t));}
  loop(t){if(t-this.last>=33){this.time+=this.last?Math.min(t-this.last,80)/1000:0;this.last=t;this.draw();}this.frame=requestAnimationFrame(t=>this.loop(t));}
  draw(){
    const c=this.ctx,w=this.w,h=this.h;if(!w||!h)return;c.clearRect(0,0,w,h);
    c.lineWidth=.6;c.strokeStyle='#80b7d010';c.beginPath();for(let i=0;i<12;i++){const x=w*(i/11);c.moveTo(w*.5+(x-w*.5)*.2,h*.32);c.lineTo(x,h);}for(let j=0;j<10;j++){const y=h*(.4+j*j*.007);c.moveTo(0,y);c.lineTo(w,y);}c.stroke();
    const cx=w*.76,cy=h*.42;c.strokeStyle='#83bad21c';c.beginPath();c.ellipse(cx,cy,w*.24,h*.38,-.3,0,Math.PI*2);c.stroke();c.strokeStyle='#b4d7e42a';c.beginPath();c.ellipse(cx,cy,w*.22,h*.35,-.3,this.time*.025,this.time*.025+.6);c.stroke();
    for(const p of this.particles){const y=((p.y-this.time*p.s)%1+1)%1;c.fillStyle=p.r>1?'#a6d6ee55':'#7daec92d';c.fillRect(p.x*w,y*h,p.r,p.r);}
  }
}
