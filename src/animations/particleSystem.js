/** Bounded Canvas particles. Time is supplied by the presentation clock, never the simulation. */
export class ParticleSystem {
  constructor(canvas, limit=120) {
    this.canvas=canvas; this.ctx=canvas.getContext('2d'); this.particles=[]; this.limit=limit; this.width=1; this.height=1;
  }
  resize(width,height) {
    this.width=width; this.height=height;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    this.canvas.width=Math.round(width*dpr); this.canvas.height=Math.round(height*dpr);
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  burst(position,color,count=14,seed=1,kind='spark') {
    for(let i=0;i<count && this.particles.length<this.limit;i++) {
      const a=(i/count)*Math.PI*2+seed*.71, power=45+((i*37+seed*17)%105);
      this.particles.push({x:position.x,y:position.y,vx:Math.cos(a)*power,vy:Math.sin(a)*power-35,age:0,life:460+(i*83)%480,color,size:2+(i%3),kind});
    }
  }
  update(ms) {
    const c=this.ctx; c.clearRect(0,0,this.width,this.height);
    this.particles=this.particles.filter(p=>p.age<p.life);
    for(const p of this.particles) {
      p.age+=ms; const t=p.age/1000, alpha=Math.max(0,1-p.age/p.life);
      c.globalAlpha=alpha; c.fillStyle=p.color; c.strokeStyle=p.color;
      const x=p.x+p.vx*t,y=p.y+p.vy*t+60*t*t;
      if(p.kind==='music'){c.font='18px serif';c.fillText('♪',x,y);}
      else {c.beginPath();c.moveTo(x,y);c.lineTo(x-p.vx*.025,y-p.vy*.025);c.lineWidth=p.size*alpha;c.stroke();}
    }
    c.globalAlpha=1;
  }
  clear(){this.particles.length=0;this.ctx.clearRect(0,0,this.width,this.height);}
}
