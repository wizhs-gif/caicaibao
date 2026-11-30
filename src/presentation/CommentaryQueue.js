/** A small visual queue. Reading time is independent of battle speed and simulation. */
export class CommentaryQueue {
  constructor(show) { this.show=show;this.time=0;this.current=null;this.queue=[]; }
  push(text,kind,priority=1) {
    if(!text)return;
    const item={text,kind,priority,created:this.time};
    if(!this.current){this.display(item);return;}
    if(this.current.text===text||this.queue.some(row=>row.text===text))return;
    this.queue.push(item);
    this.queue.sort((a,b)=>b.priority-a.priority||b.created-a.created);
    this.queue=this.queue.slice(0,4);
  }
  display(item){this.current={...item,until:this.time+(item.priority>=3?3600:2800)};this.show(item);}
  update(ms){
    this.time+=Math.max(0,ms);
    this.queue=this.queue.filter(row=>this.time-row.created<=10000);
    if(this.current&&this.time<this.current.until)return;
    const next=this.queue.shift();if(next)this.display(next);else this.current=null;
  }
  finish(text,kind='battle_end'){this.queue=[];this.display({text,kind,priority:5,created:this.time});}
}
