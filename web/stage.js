// Rear view. Fixed casters and cushions, articulated shoulders, hip lift, scarf and tail.
window.drawOfficeChair=function(c,x,y,size,force,time){
 const k=Math.min(1,Math.max(0,force)),a=k*k*(3-2*k),s=Math.sin(time*13),b=Math.sin(time*3),ink='#151126';
 c.save();c.translate(x,y);c.scale(size/300,size/300);c.lineJoin=c.lineCap='round';
 function paint(fill,stroke=ink,w=5){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
 function box(x,y,w,h,r,col,outline=ink,sw=5){c.beginPath();c.roundRect(x,y,w,h,r);paint(col,outline,sw)}
 function oval(x,y,w,h,col,st=ink,sw=5){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);paint(col,st,sw)}
 function path(p,col,st=ink,sw=5){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(col)c.closePath();paint(col,st,sw)}
 function stripe(p,col,w){path(p,null,col,w)}
 function both(fn){for(const i of [-1,1]){c.save();c.scale(i,1);fn(i);c.restore()}}
 function curve(coords,color,w){c.beginPath();c.moveTo(...coords.slice(0,2));for(let j=2;j<coords.length;j+=6)c.bezierCurveTo(...coords.slice(j,j+6));paint(null,color,w)}
 function burst(x,y,r,fill){let points=[];for(let i=0;i<16;i++){let j=i%2?r*.37:r,t=i*Math.PI/8;points.push(x+j*Math.sin(t),y+j*Math.cos(t))}path(points,fill,ink,3)}
 oval(0,132,99,12,'#040a21a1',null);
 if(a>.06){c.save();c.globalAlpha=a*.75;const r=c.createRadialGradient(0,52,12,0,52,126);r.addColorStop(0,'#ff9600');r.addColorStop(1,'#ff960000');oval(0,52,128,108,r,null);c.restore()}
 // Five-spoke chrome base, pneumatic column and adjustment lever.
 box(-14,70,28,47,7,'#516383');box(-6,77,9,36,4,'#ddf3ff',null);
 both(()=>{for(let j of [0,1]){
  let n=j?46:80,h=j?114:126;
  stripe([2,105,n,h-6,n,h],ink,18);stripe([2,105,n,h-6,n,h],'#8093ae',9);
  stripe([5,101,n-2,h-10],'#d4ecf5',3);box(n-12,h-5,23,15,7,'#293452');oval(n,h+2,4,4,'#8ed0dd',null)
 }});
 box(-12,105,24,26,7,'#596785');box(-13,124,26,17,8,'#22213b');stripe([-7,128,5,128],'#91bfd9',3);
 stripe([25,87,57,98,81,87],ink,8);box(73,80,26,11,5,'#ff9532',ink,4);
 // Bright high-backed chair, two side bolsters, thick padded arms.
 box(-76,-43,152,118,35,'#092d53','#151126',7);
 box(-67,-37,134,100,29,'#168eaa',null);
 both(()=>{box(56,-29,18,90,8,'#40ded7',ink,4);box(78,24,12,45,5,'#657496');box(66,17,38,15,7,'#4ff3de');stripe([75,21,94,21],'#ddffff',3)});
 box(-85,59,170,28,14,'#17587b');box(-79,57,158,19,9,'#2cc6d3',ink,4);
 stripe([-64,63,64,63],'#abfff4',4);
 // Sway and tuck the clothed hips without moving the chair.
 const lift=17*a+1.6*s*a,wx=1-.23*a,shake=1.9*a*s;
 c.save();c.translate(shake, -lift+1.4*b*(1-a));
 const tail=[38,47,94,78-19*a,132,46-19*a,114,12-18*a,97,-10-17*a,80,18-27*a,99,21-23*a];
 curve(tail,ink,18);curve(tail,'#d97632',10);curve(tail,'#ffa846',3);
 both(()=>{
  oval(37,46+lift*.58,23,15,'#2a345f');
  oval(45,53+lift*.53,16,6,'#ffe8b9',ink,4);
  curve([30,-18,64,-19-14*a,56,20,84,15+lift],'#191634',26);
  curve([30,-18,64,-19-14*a,56,20,84,15+lift],'#557de4',17);
  oval(85,12+lift,12,9,'#ffb574',ink,4);
 });
 c.save();c.scale(wx,1);
 both(()=>{oval(24,45,32,21+4*a,'#344891');oval(24,50,26,13,'#4f74e2',null);
  stripe([16,40,36,40,34,49,26,53,17,49],'#b9dffe',2.5)});
 c.restore();
 path([-41,-22,-20,-38,20,-38,41,-22,36,24,44,35,-44,35,-36,24],'#2754b2');
 path([-24,-10,25,-10,26,27,-26,27],'#578cf2',null);stripe([0,-3,0,26],'#264ca6',3);
 box(-44,28,88,9,4,'#131736',ink,2);box(-8,28,16,9,2,'#ffdf71',ink,2);
 c.save();c.translate(0,-4-6*a);
 const flutter=5*Math.sin(time*7)+21*a;
 path([-21,-23,-52,-14,-83,-32-flutter,-78,-16-flutter,-96,-13-flutter,-56,4,-18,-7],'#ff3b45');
 box(-45,-36,90,26,11,'#ec1535');stripe([-33,-19,25,-15],'#ff8054',4);
 c.translate(0,-62);c.scale(1+.045*a,1+.045*a);
 both(()=>{oval(54,1,22,22,'#b85325');oval(56,1,13,13,'#ffb978',ink,3);curve([55,8,67,1,57,-7,52,0],'#b04727',3)});
 oval(0,-3,58,44,'#8d391c');oval(-1,-10,54,34,'#c9652a',null);
 path([-37,-30,-43,-54,-18,-43,-13,-61,0,-46,27,-57,22,-35],'#c9652a');
 stripe([-34,-30,-13,-22,19,-28],'#c9652a',12);
 curve([-42,-13,-30,-33,-7,-14,8,-32],'#f8a64b',6);
 curve([-37,16,-18,30,15,32,34,15],'#67251a',4);
 c.restore();c.restore();
 // Visible lower backrest with a lift chevron and compressed seat springs.
 both(()=>{stripe([54,64,64,39,63,8],ink,13);stripe([54,64,64,39,63,8],'#809bbe',6)});
 box(-66,-7,132,31,13,'#0b4865');box(-60,-4,120,20,9,'#2e98b0',null);
 stripe([-51,0,51,0],'#80fff3',3);
 for(const dx of [-41,-31,31,41])stripe([dx,6,dx,13],'#07526d',3);
 const hot=a>.2?'#ffe333':'#79ffe2';
 if(a>.08){c.save();c.globalAlpha=a;oval(0,52-lift*.45,50*wx,15,'#ffdb4566','#ffdf54',4);c.restore()}
 // Bold rising arrows aligned with the seat, not the character's head.
 both(()=>{
   const q=68-42*a-4*a*s;
   for(let j=0;j<2;j++){let h=q+j*17;
    path([84,h,106,h-19,128,h,128,h+13,106,h-4,84,h+13],j?'#ff9235':hot,ink,4)}
   if(a>.22){
    stripe([75,57-lift,57,52-lift],ink,7);stripe([75,57-lift,57,52-lift],'#fff776',4);
    path([50,52-lift,62,43-lift,60,60-lift],'#fff776',ink,2);
    burst(105,-58-10*a,15+5*s,hot);
    path([73,-88,80,-113,96,-109,85,-95,102,-96,81,-74,85,-89],'#ffdf36',ink,3);
    oval(81,-39+6*s,5,10,'#64edff',ink,3)
   }
 });
 c.save();c.translate(0,9-4*a);
 path([0,-22,22,-2,11,-2,11,14,-11,14,-11,-2,-22,-2],hot,ink,4);c.restore();
 if(a>.16){stripe([-20,67,-9,62,0,67,10,62,20,67],'#fff67b',4)}
 c.restore()
};

(function(){
// 猿气打卡 • song, input windows and rails share this beat grid.
globalThis.Rush=(()=>{
 const tempo=[156,168,180],finish=116,goal=45;
 const charts=[
 [4,8,12,18,24,28,32,38,44,48,52,58,64,68,72,78,84,88,92,98],
 [4,8,14,18,24,28,34,40,44,50,56,60,66,72,76,82,88,92,98,104],
 [4,8,12,16,22,26,32,36,40,44,52,56,60,66,72,80,84,88,94,102]];
 const notes=charts.flatMap((chart,k)=>chart.map((b,i)=>{
   const spb=60/tempo[k],start=k*40+b*spb;
   return [start,start+spb*((chart[i+1]??200)-b>=6&&i%3===0?3:2)]
 }));
 let url;
 function music(){
  if(url)return url;
  // Render once. A cached PCM track keeps pause, replay, mute and scoring on one clock.
  const sr=24000,n=120*sr,buffer=new ArrayBuffer(n*2+44),d=new DataView(buffer);
  function text(i,s){for(const c of s)d.setUint8(i++,c.charCodeAt(0))}
  function int(i,x){d.setUint32(i,x,true)}
  text(0,'RIFF');int(4,n*2+36);text(8,'WAVEfmt ');int(16,16);int(20,65537);int(24,sr);int(28,2*sr);
  int(32,1048578);text(36,'data');int(40,n*2)
  const track=new Float32Array(n),memo=new Map(),tau=Math.PI*2,sin=x=>Math.sin(tau*x),exp=x=>Math.exp(-x);
  let seed=11;
  function play(t,key,pitch,vol=1,echo=false){
   const id=key+pitch;let a=memo.get(id)
   if(!a){
    const length={kick:.28,hat:.09,clap:.2,bass:.21,bo:.24,re:.31,chip:.16,fall:.2,up:.18,crash:.78}[key]
    a=new Float32Array(Math.floor(length*sr));let prev=0,lp=0;
    for(let i=0;i<a.length;i++){
     let z=i/sr,p=z*440*2**((pitch-69)/12),q=p*(1-.075*exp(z*38)),v=0;
     seed=(Math.imul(1664525,seed)+1013904223)>>>0
     const noise=seed/2147483648-1,hi=noise-prev;prev=noise;lp=.67*lp+.33*noise;
     switch(key){
      case 'kick':v=.64*(sin(51*z+2.2*(1-exp(70*z)))+.22*noise*exp(190*z))*exp(12*z);break
      case 'hat':v=.075*hi*exp(42*z);break
      case 'clap':v=.33*(lp+.28*hi)*exp(20*z)*(z<.039?(.35+.65*Math.cos(z*475)**2):1);break
      case 'bass':v=.31*Math.tanh(1.7*sin(p)+.7*sin(2*p)+.4*sin(3*p))*exp(6*z);break
      case 'bo':v=.26*(sin(q)+.58*sin(2*q+.23*exp(16*z))+.26*sin(3*q)+.23*sin(5*q)*exp(20*z))*exp(9*z);break
      case 're':v=.195*(sin(q+.04*sin(z*7))+.39*sin(3*q)+.13*sin(4*q))*exp(6*z);break
      case 'chip':v=.122*(sin(p)+.22*sin(p*2))*exp(13*z);break
      case 'up':v=.23*sin(p+.07*sin(4*p))*exp(10*z);break
      case 'fall':v=.21*sin(p*(1-.85*z))*exp(10*z);break
      case 'crash':v=.17*(lp+.28*hi)*exp(z*5);break
     }
     a[i]=v*Math.min(1,i/60,(a.length-i)/380)
    }
    memo.set(id,a)
   }
   const at=Math.round(t*sr)
   for(let i=0;i<a.length&&at+i<n;i++)track[at+i]+=a[i]*vol;
   if(echo)play(t+.167,key,pitch,vol*.21)
  }
  const riff=[0,0,7,0,10,7,3,7, 0,0,7,0,12,10,7,3];
  for(let k=0;k<3;k++){
    const dt=15/tempo[k],count=tempo[k]*8/3;
    for(let i=0;i<count;i++){
     const t=40*k+i*dt,bar=i>>4,u=i%16,root=[38,38,34,36,38,41,36,33][bar%8];
     if(t>=finish)break;
     if(u===0&&bar%4===0)play(t,'crash',0)
     if(!(u%4))play(t,'kick',0,u===0?1:.88)
     if(u===4||u===12)play(t,'clap',0,1.32)
     if(u%2===0||k>0&&u%4===3)play(t,'hat',0,u%4===2?1.35:.6)
     if(u%4===2||u===7||u===15)play(t,'bass',root+(u===7?12:0),u%2?.63:1)
     if(u===3||u===11)for(const p of [12,19,27])play(t,'chip',root+p,.68)
     if(i%2===0){
      const j=(i>>1)%16, p=62+riff[j]+(bar%8===7&&j>=12?-2:0);
      if(bar%4!==3||j%8<5)play(t,bar%4<2?'bo':'re',p,1,true)
      if(k===2||bar%8===5)play(t,'chip',p+12,.75)
     }
     if(bar%4===3&&u>=10){play(t,'clap',0,.55+(u-10)*.12);play(t,'bo',62+[0,3,7,10,12,15][u-10],.8)}
    }
  }
  for(const [on,off] of notes){
   play(on,'up',86);play(on+.06,'up',93,.74)
   play(off,'fall',81);play(off+.06,'fall',74,.82)
  }
  play(finish,'kick',0);play(finish,'crash',0)
  ;[62,65,69,74,77,81,86].forEach((p,i)=>play(finish+.145*i,'bo',p,1,true))
  for(let j=0;j<4;j++){play(117.34+.33*j,'bass',38,.9);play(117.34+.33*j,'re',[77,76,69,74][j],1,true)}
  const pcm=new Int16Array(buffer,44);for(let i=0;i<n;i++){const x=track[i];pcm[i]=31000*x/(.72+Math.abs(x)*.74)}
  return url=URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}))
 }
 return {tempo,notes,music,goal,finish}
})();

const notes=[[8,32/3],[56/3,64/3],[88/3,32],[42,44],[52,54.5],[63,65],[81.6,83.2],[89.6,91.6],[96.8,98.4],[105.6,108]]
const pi=Math.PI,tau=pi*2,{sin,cos,pow,abs,floor,max,min}=Math;
const clamp=x=>min(1,max(0,x)), ease=x=>(x=clamp(x),x*x*(3-2*x)),frac=x=>x-floor(x),rnd=i=>frac(sin(i*78.233+5.3)*43758.5453),num=i=>String(i).padStart(2,'0')
const C=['#5affeb','#ff78e0','#ffb649'],G='#ffdf76',M='#8effed',W='#fffdf3',deep='#081026',lv=['提肛小白','提肛达人','提肛狂魔'],names=['云端工位','霓虹深圳','日冕风暴']
function Stage(c,pics){
const cx=360,H=1280
function paint(f){c.save();f();c.restore()}
function pos(x,y,r,s,fn){paint(()=>{c.translate(x,y);c.rotate(r);c.scale(s,s);fn()})}
function opacity(a,fn){if(a>0)paint(()=>{c.globalAlpha*=clamp(a);fn()})}
function grad(y1,y2,...colors){let g=c.createLinearGradient(0,y1,0,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function box(x,y,w,h,color,r=0,border=null,line=1){c.fillStyle=color;if(!r&&!border){c.fillRect(x,y,w,h);return}c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill();if(border){c.strokeStyle=border;c.lineWidth=line;c.stroke()}}
function line(x,y,x1,y1,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function ring(x,y,r,col,w=2,from=0,to=tau){c.beginPath();c.arc(x,y,r,from,to);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function poly(a,col){c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
function glow(x,y,r,col,k=1){paint(()=>{c.translate(x,y);c.scale(1,k);let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(-r,-r,r*2,r*2,g)})}
function txt(str,x,y,size,color=W,align='center',stroke=0,font=0,width=645){
 c.font=font===1?size+'px Impact, Arial':(font===2?'500 ':'900 ')+size+'px "HarmonyOS Sans SC","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 if(stroke){c.lineWidth=stroke;c.strokeStyle='#060d20ec';c.strokeText(str,x,y,width)}
 c.fillStyle=color;c.fillText(str,x,y,width)
}
function headline(str,y,size,color=W,maxw=635,anchor=360){
 pos(anchor,y,0,1,()=>{c.transform(1,0,-.108,1,0,0);txt(str,1,6,size,'#060d20','center',9,0,maxw);txt(str,0,0,size,color,'center',1.5,0,maxw)})
}
function bg(k,t,z=1,offset=0){
 let img=pics[['sky','city','space','desk'][k]]
 let f=z*(1.023+.013*sin(.8*t)),w=720*f,h=1280*f
 c.drawImage(img,360-w/2+6*sin(.62*t),510-h*510/1280+offset,w,h)
 box(0,0,720,320,grad(0,320,'#040c22ee','#030b2244','#07142c00'))
 box(0,670,720,610,grad(670,1280,'#040a1600','#050e25a8','#02081bee'))
}
function stars(t,k,active=0){
 let col=C[k]||G
 for(let i=0;i<131;i++){
  let a=rnd(i+22)*tau,u=frac(rnd(i)+t*(.077+.09*rnd(i+315)+k*.021)),r=55+u*u*850;
  let x=360+cos(a)*r,y=480+sin(a)*r;
  if(x<0||x>720||y<0||y>1190)continue;
  let v=.5+.5*sin(t*5+i*16)
  if(i%5===0||active){let b=r*(.012+.085*active);line(x,y,x-b*cos(a),y-b*sin(a),i%3?col+'83':'#fff4c9cc',.4+u*1.8)}
  else dot(x,y,.48+u*2.1*v,i%3?'#fffadfdb':col)
 }
}
function flower(x,y,r,close,t,ornament=true){
 let v=clamp(close)
 pos(x,y,0,r/145,()=>{
  if(ornament){
   glow(0,0,222,'#06142af0');dot(0,0,162,'#08142e80');ring(0,0,161,'#ffedb2aa',1.3)
   for(let j=0;j<4;j++){let a=t*.17+pi*j/2;ring(0,0,167,'#ffdf80c8',3,a,a+1.04);dot(167*cos(a),167*sin(a),3.8,W)}
   for(let j=0;j<64;j++){let a=j*pi/32-.15*t;line(174*cos(a),174*sin(a),(j%8===0?186:177)*cos(a),(j%8===0?186:177)*sin(a),'#fff6d3b9',j%8===0?2.8:1)}
  }
  glow(0,0,(185-40*v),'#ff9c35d5')
  let colors=['#b93805','#f28904','#ffb11d','#ffe35c','#fffab6']
  for(let j=0;j<6;j++){
   let n=[31,29,26,22,17,13][j],L=150-19.4*j;
   let q=ease((v-.073*(5-j))/.68),length=L*(1-q*(.638-.046*j)),w=(15.8-j*1.33)*(1-.44*q)
   let gr=grad(0,-length,...(j<4?colors:['#963307','#eb7305','#ffa51b','#ffdf57','#ffeea0']))
   for(let i=0;i<n;i++){
    let a=i*tau/n+.165*j+.049*t+q*.33, l=length*(.94+.095*rnd(i*3+j*11)),bend=w*(.36*sin(i*33+j)+.36+q*.72)
    c.save();c.rotate(a);c.beginPath();c.moveTo(0,-5);c.bezierCurveTo(-w*.47,-l*.39,-w*1.4+bend,-l*.87,bend*.5,-l*.98);c.bezierCurveTo(w*.63+bend,-l*1.10,w*1.18+bend,-.84*l,w*.72,-.60*l);c.quadraticCurveTo(w*.28,-l*.24,0,-5);c.fillStyle=gr;c.fill();c.strokeStyle='#a3450a99';c.lineWidth=.92;c.stroke();
    c.beginPath();c.moveTo(1,-.35*l);c.quadraticCurveTo(w*.32+bend,-.87*l,bend*.74,-.95*l);c.strokeStyle='#fffbbb88';c.lineWidth=1.55;c.stroke();c.restore()
   }
  }
  let scale=1-.31*v
  dot(0,0,21*scale,'#d77206')
  for(let j=0;j<88;j++){let a=j*2.399963+t*.3,l=Math.sqrt(j)*2.28*scale;dot(l*cos(a),l*sin(a),2.1*scale,j%4?'#ffbb19':'#ffec63')}
 })
}
function monkey(x,y,w,t,fire,tilt=0){
 let im=pics.hero
 pos(x,y,tilt,w/1000,()=>{
  if(fire>0)for(let i of [-1,1]){
    let l=270+fire*350+58*sin(34*t+i)
    pos(i===1?202:-277,325,-i*.18,1,()=>{
     glow(0,90,143,'#3cefffca',2.6)
     poly([[-42,15],[0,l],[43,18]],grad(0,l,'#efffff','#24eaff','#67faff00'))
     poly([[-25,18],[0,l*.53],[25,18]],'#fffbd6f0')
    })
  }
  c.drawImage(im,-500,-500*im.height/im.width,1000,1000*im.height/im.width)
 })
}
function track(t,k,active,pulse,fast=false,key=false){
 const rail=fast?Rush.notes:notes;
 let col=C[k],b=(fast?(t-40*k)*Rush.tempo[k]/60:(t-[8,40,80][k])*[1.5,2,2.5][k]),y0=473
 function x(j,d){return 360+j*(21+301*d)}
 function y(d){return y0+440*d}
 function stripe(j,s,g){poly([[x(j-s,0),y(0)],[x(j+s,0),y(0)],[x(j+s,1.85),y(1.85)],[x(j-s,1.85),y(1.85)]],g)}
 stripe(0,1,grad(y0,1120,'#10224920','#040e2ad9','#060c24f5'));stripe(0,.44,grad(y0,1050,col+'55',col+'2c','#02052381'))
 for(let i of [-1,1]){
  stripe(i,.096,col+'23');stripe(i,.012,col);stripe(i*1.058,.004,W);stripe(i*.44,.005,col+'ca')
  for(let j=2;j<10;j++){stripe(i*(1.16+j*.25),.002,col+'41')}
  for(let j=0;j<35;j++){
    let d=.19+j*.023,u=(.05+.81*rnd(j))*(.6+sin(t*7+j*.6)*.36)+pulse*.47,h=(10+85*u)*d,xx=x(i*1.145,d);
    box(xx-3.4*d,y(d)-h,6.8*d,h,col+'a3');box(xx-3.4*d,y(d)-h,6.8*d,2.8*d,W)
  }
 }
 for(let i=0;i<18;i++){
  let d=pow((i+frac(b))/16,2.25)*1.34
  line(x(-1,d),y(d),x(1,d),y(d),col+'53',1.2*d)
  for(let j of [-1,1]){let u=d+.046*d;line(x(j*1.025,d),y(d),x(j*1.025,u),y(u),W,5*d);line(x(1.58*j,d),y(d),x(j*1.58,u),y(u),col+'80',3*d)}
 }
 glow(360,477,231,'#fff7cfc9',.105);glow(360,477,95,'#ffffffce',.25)
 for(let i=rail.length-1;i>=0;i--){
  let [on,off]=rail[i],lead=fast?[1.52,1.33,1.15][k]:[4.5,3.7,3.2][k],d=1-(on-t)/lead,e=1-(off-t)/lead
  if(d<0||e>=1)continue
  d=clamp(d)**1.5;e=clamp(e)**1.5
  let color=t<on?G:'#ffd233'
  poly([[x(-.41,e),y(e)],[x(.41,e),y(e)],[x(.41,d),y(d)],[x(-.41,d),y(d)]],grad(y(e),y(d)+1,'#ffc43b33','#ffb116ad'))
  for(let j of [-1,1])line(x(.41*j,e),y(e),x(.41*j,d),y(d),G,2+2*d)
  if(e>.12){box(x(-.48,e),y(e)-7*e,(21+301*e)*.96,13*e,M,6)}
  let w=32+299*d,h=7+47*d
  glow(360,y(d),w*.8,'#ffa6137d',.38);box(360-w/2,y(d)-h/2,w,h,color,9*d+2,'#fffbe4',1+d*2)
  if(d>.66)txt(fast?(t<on?'到 线':'保 持'):t<on?'夹 紧':'轻 轻 保 持',360,y(d),8+d*23,'#422004')
 }
 box(83,912,106,3,W);box(531,912,106,3,W);if(!active&&t<108)glow(360,914,302,col+'55',.05)
 for(let i of [-1,1])poly([[360+i*310,915],[360+i*283,903],[360+i*283,927]],W)
 box(0,935,720,345,grad(935,1200,'#040c1d00','#040c21e5','#04091a'))
}
function burst(t,t0,x,y,col){
 let a=(t-t0)/.95;if(a<0||a>=1)return
 opacity(1-a,()=>{ring(x,y,15+250*pow(a,.57),col,4*(1-a))
 for(let i=0;i<46;i++){let k=i*2.4,l=(120+370*rnd(i))*pow(a,.65),xx=x+cos(k)*l,yy=y+sin(k)*l+a*a*127;line(xx,yy,xx-23*cos(k)*(1-a),yy-23*sin(k)*(1-a),i%2?col:W,1+rnd(i)*4)}
 })
}
function demo(t){
 let a=0
 for(let [on,off] of notes)if(t>=on&&t<off+.72)a=ease((t-on)*3.1)*(1-ease((t-off)*1.58))
 return a
}
function render(t,o={}){
 const fast=!!o.judge,notes=fast?Rush.notes:Rhythm.notes,N=notes.length,key=fast&&o.mode==="K",hand=key||(fast&&o.mode==="D");
 const brow=!!o.judge&&o.mode==='B'
 let k=t<40?0:t<80?1:2,beat=(fast?(t-40*k)*Rush.tempo[k]/60:(t-[8,40,80][k])*[1.5,2,2.5][k]),p=pow(1-frac(beat),3),col=C[k],j=o.judge,level=j?clamp(o.level||0):demo(t)
 let index=notes.findIndex(n=>t<n[1]);if(index<0)index=N
 let up=index<N&&notes[index][0]<=t,remain=index<N?(notes[index][up?1:0]-t):(fast?Rush.finish:112)-t
 let cup=!fast&&t>=72&&t<77.3,go=!fast&&t<8,finish=t>=(fast?Rush.finish:112),manual=!!j&&o.mode==='D'
 bg(k,t,1+level*.026)
 if(!finish)track(t,k,up,p,fast,key)
 stars(t,k,.86*level)
 if(finish){
  let f=t-(fast?Rush.finish:112);box(0,0,720,H,grad(0,H,'#03092239','#180d1b44','#070d21ef'))
  for(let i=0;i<10;i++)burst(f,i*.77,75+rnd(i)*540,210+rnd(i+52)*530,G)
  monkey(360,590+17*sin(f*2.1)-42*ease(f*1.5),474+31*ease(f),t,.8,-.08+.04*cos(f))
  if(!brow)txt('程序猿白瑞   /   夹缝求生',360,140,24,G,'center',4)
  headline(j?(j.passed?'挑战通关！':'挑战结束'):'跟练结束',243,83,W)
  headline(j?'命中 '+j.hits+' / 60 组':'准点下班！',868,69,G)
  txt(j?'最佳连击  '+j.best+'     ·     节奏成绩':'今天这班，就上到这儿。',360,959,34,W,'center',6)
  txt('彻底放松  ·  正常呼吸',360,1023,26,M,'center',5)
  if(!j)txt('夹缝求生 · 工位提肛音游',360,1115,24,'#ddedff','center',3)
  return
 }
 let a=120-Math.floor(t)
 txt('0'+(k+1)+'   /   '+names[k],48,53,19,col,'left',4)
 txt(lv[k],46,103,44,W,'left',5)
 txt((key?'极速挑战':brow?'皱眉挑战':j?'设备挑战':o.mock?'玩法演示':'跟练示范')+'   ·   '+(fast?Rush.tempo:[90,120,150])[k]+' BPM',654,52,18,W,'right',4)
 txt(num(floor(a/60))+':'+num(a%60),655,105,49,W,'right',4,1)
 for(let i=0;i<3;i++){
  let w=195,xx=48+i*203
  box(xx,brow?184:145,w,5,'#d3e5ff54',2)
  box(xx,brow?184:145,w*clamp((t-[0,40,80][i])/40),5,C[i],2)
 }
 flower(360,brow?337:319,127+p*3,level,t)
 for(let [on,off] of notes){burst(t,on,360,901,G);burst(t,off,360,320,M)}
 if(fast){
   const pulse=1-frac(beat)
   for(const side of [-1,1])for(let i=0;i<8;i++){
    const d=frac(beat*.38+i*.138),x=360+side*(168+d*209),y=309+d*596;
    line(x,y,x+side*(6+13*pulse),y+18+32*pulse,i%2?col+'aa':'#ffdb8466',1+d*3)
   }
   if(j.hits&&t-j.at<.38&&j.results[j._next-1]===1&&j._active<0)burst(t,j.at,360,908,M)
  }
 if(!cup){
   const sx=go?118:157,sy=go?887:637;
   glow(sx,sy,166,level>.4?'#ffa22a99':'#39fff633');
   drawOfficeChair(c,sx,sy,go?172:300,level,t);
   if(!go){
    box(59,791,196,48,'#081833ec',22,level>.4?G:M,2);
    txt(level>.4?'提肛  ↑  夹紧':'提肛  ·  放松',157,815,25,level>.4?G:M,'center',0,0,172)
   }
 }
 if(cup){
   let u=t-72
   pos(360,672,0,.8+.2*ease(u*4),()=>{
    box(-278,-137,556,274,'#09172bf8',24,M,2)
    txt('工作群    /    刚刚',-241,-94,22,M,'left')
    txt('临时加个会。',-232,-20,47,W,'left')
    box(-42,38,281,66,'#7bf3d7',14)
    txt('收到，正在放松',99,71,28,deep)
   })
 }else if(go){
   if(t<5){
    headline('夹缝求生',542,86)
    headline('工位提肛音游',637,52,G)
    txt(brow?'看到夹紧就皱眉，放松就松眉':manual?'看到夹紧就用手按，放松就松手':j?'信号跟拍  ·  收放都踩准才得分':'花合就夹紧  ·  花开就放松',360,737,31,W,'center',7)
    txt('坐稳，正常呼吸，不适就停',360,804,25,M,'center',6)
   }else{
    headline(String(Math.ceil(8-t)),609,143,G);txt('准备起飞',360,722,31,W,'center',7)
   }
 }else{
   let phrase=up?(hand?'按 住':brow?'皱 眉':'夹 紧'):(index===N?'放 松':((fast?remain<.65||t<1.55:remain<=2.02&&t>11)?'准 备':hand?'松 开':'放 松'))
   let titleColor=up?G:phrase==='准 备'?W:M
   headline(manual?(up?'按 住':phrase==='放 松'?'松 手':phrase):phrase,565,84+3*p,titleColor,338,478)
   let sub=up?(hand?'金条结束就松手':brow?'轻皱眉头，保持到放松提示':'轻轻夹紧，别憋气'):(index===N?'肩膀也放轻松':(phrase==='准 备'?'保持放松，等金条到线':hand?'松手，等下一拍':'自然呼吸，完全放松'))
   txt(manual?(up?'手指轻按，等提示松手':index===N?'手指放松':phrase==='准 备'?'手指悬空，等金条到线':'手指离开开关垫'):sub,478,641,25,W,'center',6,0,374)
   if(j&&t-j.at<.5&&j.message)txt(j.message,478,714,37,G,'center',7,0,360)
   else if(up)ring(360,brow?337:319,144,G,5,-pi/2,-pi/2+tau*clamp(remain/(notes[index][1]-notes[index][0])))
 }
 let step=cup?'临时加会  ·  休息一下':(index===N?'本轮结束   /   休息':up?(hand?'距松手  ':'距放松  ')+remain.toFixed(1)+' 秒':(hand?'距按下  ':brow?'距皱眉  ':'距夹紧  ')+remain.toFixed(1)+' 秒')
 txt(manual?step.replace('距放松','距松手').replace('距夹紧','距按下'):step,360,969,33,up?G:W,'center',5)
 for(let slot=0;slot<(fast?20:10);slot++){
  let i=fast?20*k+slot:slot,x=fast?84+slot*29:115+i*54,done=t>=notes[i][1],res=j&&j.results[i]
  box(x-(fast?11:19),1013,(fast?22:38),9,j?(res===1?G:res===-1?'#ff8376':'#c3e3ff50'):done?col:'#c3e3ff50',4)
  if(i===index)box(x-(fast?11:19),1013,(fast?22:38)*clamp(1-remain/(up?notes[i][1]-notes[i][0]:fast?1.5:8)),9,G,4)
 }
 txt(key?'命中 '+j.hits+' / 45    ·    连击 '+j.combo+'    ·    第 '+Math.min(60,index+1)+' / 60 组':j?'命中 '+j.hits+' 组    /    连击 '+j.combo+'    /    '+(o.mode==='D'?'开关':(brow?'皱眉幅度 ':'坐垫信号 ')+Math.round(level*100)+'%'):(o.mock?'互动演示  ·  模拟信号':'第 '+Math.min(10,index+1)+' / 10 组    ·    量力而行，不适就停'),360,1069,23,W,'center',4)
 if(!j&&!o.mock)txt('程序猿白瑞   /   夹缝求生',360,1166,18,'#c2d6e3ab')
 for(let t0 of [40,80])opacity(.42*(1-clamp(abs(t-t0)/.26)),()=>box(0,0,720,H,'#ffe5b3'))
}
return {render,bg,glow,box,txt,line,ring,poly,dot,headline,flower,monkey,stars,pos,paint,opacity,burst,track,grad,demo}
}
globalThis.Rhythm={Stage,notes,C,G,M,W,deep,num,clamp,ease,lv,names}
})()

