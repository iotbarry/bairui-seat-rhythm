/* One-button runner. Simulation in seconds, measured relative to the player's feet. */
(() => {
class Runner{
  constructor(emit){this.emit=emit;this.view(630,290);this.reset()}
  view(w,h){
    const oldX=this.x,oldSpeed=this.speed;
    this.w=w;this.h=h;this.x=Math.round(Math.max(62,w*.185));this.g=Math.round(h*.862);
    this.base=Math.min(375,93+w*.49);this.top=Math.min(529,143+w*.67);
    this.speed=this.base+(this.top-this.base)*(this.pace||0);
    if(this.chunks)for(const ob of this.chunks){
      const ratio=this.speed/oldSpeed;
      ob.x=this.x+(ob.x-oldX)*ratio;ob.gap*=ratio;
      for(const b of ob.fruit)b.offset*=ratio
    }
  }
  reset(){
    Object.assign(this,{state:'home',distance:0,y:0,v:0,buffer:0,elapsed:0,speed:this.base,pace:0,fruit:0,passed:0,jumps:0,chunks:[],next:0,id:0,points:0});
  }
  start(leap=false){
    this.reset();this.state='run';this.next=this.x+this.speed*1.31;this.populate();if(leap)this.jump()
  }
  jump(){
    if(this.state!=='run')return false;
    if(this.y>0){if(this.v<0&&this.y<36)this.buffer=.1;return false}
    this.v=477;this.buffer=0;this.jumps++;this.emit('jump',this.x,this.g);return true
  }
  populate(){
    const last=this.chunks.at(-1);
    if(last)this.next=last.x+last.gap;
    while(this.next<this.w+this.top*2){
      const multi=this.speed>=252&&[2,6,9].includes(this.id%10);
      const beat=60/(156+34*this.pace);
      const beats=[3,4,3,3,4,3,4,3,3,4][this.id%10]+(this.id>=10&&Math.random()<.18?1:0);
      const gap=beats*beat*this.speed;
      this.chunks.push({id:this.id,x:this.next,kind:multi?'pair':this.id%3===1?'stump':'box',done:false,gap,
        fruit:[-1,0,1].map(i=>({offset:i*Math.round(this.speed*.184),height:i===0?128:105,taken:false}))});
      this.id++;this.next+=gap
    }
  }
  step(dt){
    if(this.state!=='run')return;
    this.elapsed+=dt;this.pace=Math.min(1,this.elapsed/32);
    this.speed=this.base+(this.top-this.base)*this.pace;
    let dx=this.speed*dt;this.distance+=dx;
    this.y+=this.v*dt-598*dt*dt;this.v-=1196*dt;
    if(this.y<=0){const landed=this.v<-200;this.y=this.v=0;if(landed)this.emit('land',this.x,this.g);if(this.buffer>0)this.jump()}
    this.buffer=Math.max(0,this.buffer-dt);
    for(let o of this.chunks){
      o.x-=dx;
      const rel=o.x-this.x,half=o.kind==='pair'?45:o.kind==='box'?26:23;
      if(!o.done&&Math.abs(rel)<half&&this.y<(o.kind==='stump'?40:33)){
        this.state='over';this.emit('crash',this.x,this.g-this.y);return
      }
      for(const b of o.fruit){
        if(!b.taken&&Math.abs(rel+b.offset)<28&&Math.abs(b.height-this.y-34)<34){
          b.taken=true;this.fruit++;this.points+=2;this.emit('banana',o.x+b.offset,this.g-b.height)
        }
      }
      if(!o.done&&rel<-half){o.done=true;this.passed++;this.points+=10;this.emit('score',o.x,this.g-52)}
    }
    if(this.chunks[0]?.x<-130)this.chunks.shift();
    this.populate()
  }
}
window.Runner=Runner
})();
