/* Original pixel-scale artwork. Coordinates are relative to the character's feet. */
(() => {
'use strict';
const ink='#291c36',fur='#903d22',mid='#c55821',ginger='#ef872b',skin='#ffcc83',hi='#ffecad',red='#fb3745',ruby='#ad163a';
function pens(c){
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const e=(x,y,a,b,col,ol,w=2)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=col;c.fill();if(ol){c.strokeStyle=ol;c.lineWidth=w;c.stroke()}};
  const p=(col,pts,ol,w=2)=>{c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(col){c.closePath();c.fillStyle=col;c.fill()}if(ol){c.strokeStyle=ol;c.lineWidth=w;c.stroke()}};
  const l=(col,w,pts)=>p(null,pts,col,w);
  return {r,e,p,l};
}
function monkey(c,t,pose,phase){
  const {r,e,p,l}=pens(c);const air=pose==='air',run=pose==='run',dead=pose==='hit',s=Math.sin(phase),z=Math.cos(phase);
  const bob=air?0:run?Math.round(-3*Math.abs(s)):Math.round(Math.sin(t*4)*1.3)-1;
  c.save();c.lineJoin='round';c.lineCap='round';c.translate(0,bob);
  if(air)c.rotate(-.13);if(dead){c.translate(-3,3);c.rotate(-.2)}
  // spiral tail
  c.save();c.translate(-10,-16);c.rotate((run?.19*s:.16*Math.sin(t*4))+(air?.62:0));
  const tail=[0,1,-8,4,-14,4,-20,1,-23,-4,-23,-11,-19,-16,-13,-17,-9,-14,-9,-10,-12,-8];
  l(ink,8,tail);l(fur,4,tail);l(ginger,2,[-21,-10,-18,-14,-14,-15,-11,-13]);c.restore();
  // legs, shoes
  for(const side of [1,-1]){
    const ax=side*5,dx=air?side*15+3:run?Math.round(side*s*13)+3:side*8;
    const y=air?-7+side*3:run?-4-Math.round(Math.max(0,side*z)*8)-bob:-4-bob;
    const leg=[ax,-16,dx*.71,-11,dx,y-1];
    l(ink,10,leg);l(side>0?fur:mid,6,leg);
    p(ink,[dx-5,y+4,dx-6,y-2,dx-3,y-5,dx+3,y-5,dx+8,y-2,dx+9,y+3,dx+6,y+4]);
    r(dx-4,y-2,9,4,side>0?'#c57644':skin);r(dx+3,y,4,2,hi);
  }
  if(air){l(ink,9,[6,-25,18,-22,24,-28]);l(mid,5,[6,-25,18,-22,24,-28]);e(24,-28,4,4,skin,ink)}
  else {let dx=run?Math.round(s*-7):1;l(ink,10,[6,-25,15,-19,18+dx,-21]);l(fur,5,[6,-25,15,-19,18+dx,-21]);e(18+dx,-21,4,4,skin,ink)}
  e(0,-21,12,14,fur,ink,2.5);e(1,-22,10,10,mid);e(4,-20,7,10,skin);
  // windblown scarf
  const b=Math.round(3*Math.sin(phase*1.2));
  p(ruby,[-6,-33,-20,-35,-29,-33+b,-43,-37+b,-38,-31+b,-43,-27+b,-30,-25+b,-18,-29,-7,-24],ink,2);
  p(red,[-10,-32,-20,-33,-30,-31+b,-38,-34+b,-35,-29+b,-29,-28+b,-20,-31,-12,-29]);
  r(-31,-31+b,3,5,'#ffad38');e(0,-30,14,6,red,ink,2);r(-6,-29,13,2,'#ff9053');
  let dx=air?-15:run?Math.round(s*10)-11:-10,dy=air?-28:run?-15-Math.round(Math.abs(z)*4):-16;
  l(ink,11,[-8,-23,dx-4,-19,dx,dy]);l(mid,6,[-8,-23,dx-4,-19,dx,dy]);e(dx,dy,4.6,4.6,skin,ink,2);r(dx-2,dy-2,4,2,hi);
  c.translate(1,dead?1:0);
  // ears, crown & crest
  e(17,-47,8,9,mid,ink,2.5);e(17,-47,5,6,skin);
  p(fur,[-19,-43,-20,-52,-15,-60,-9,-62,-13,-67,-4,-65,-1,-70,4,-66,13,-63,19,-57,21,-50,21,-41,15,-35,7,-32,-6,-33,-15,-36],ink,3);
  p(mid,[-18,-48,-16,-56,-10,-60,-6,-61,-9,-65,-3,-63,0,-68,5,-64,12,-62,17,-57,18,-45,6,-36,-15,-40]);
  p(ginger,[-16,-53,-12,-59,-5,-61,0,-66,3,-63,9,-62,14,-59,4,-60,-4,-58,-11,-55]);
  e(-18,-45,9,9,mid,ink,2.6);e(-18,-45,6.5,6.5,skin);e(-17,-45,4,4,'#c16340');e(-15,-43,3,3,skin);
  p(skin,[-11,-48,-10,-53,-6,-57,0,-57,5,-54,9,-57,14,-57,18,-54,19,-49,19,-45,22,-43,22,-38,18,-34,12,-32,1,-32,-8,-35,-12,-41],ink,1.6);
  e(6,-40,14,6.8,hi);e(3,-38,9,4.7,hi);
  r(-10,-43,5,2,'#f38b54');r(16,-43,4,2,'#f38b54');
  for(let x of [-2,13]){
    if(dead){l(ink,2,[x-2,-51,x+2,-46]);l(ink,2,[x+2,-51,x-2,-46])}
    else if(t%3.5>3.36){r(x-2,-49,6,2,ink)}
    else {e(x,-48,3.2,4.4,ink);r(x-1,-51,2,2,'#fff');r(x,-46,2,1,'#8b4531')}
  }
  r(7,-44,2,1,ink);r(10,-44,2,1,ink);
  if(dead)e(7,-38,3,3,ink);
  else {p(ink,[-1,-41,4,-40,11,-40,15,-42,13,-38,10,-36,5,-36,2,-37]);r(5,-38,6,2,'#eb574b');r(4,-40,7,1,'#fff8df')}
  c.restore()
}
function banana(c,x,y,a=0,scale=1){
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a);c.scale(scale,scale);c.lineJoin='round';
  const {r,p}=pens(c);
  p('#ffab00',[-10,1,-6,3,-1,2,3,-1,5,-5,5,-10,8,-10,8,-6,10,-4,9,1,6,6,1,8,-5,8,-10,5],ink,2);
  p('#ffe736',[-9,3,-4,4,2,2,5,-1,6,-6,8,-4,8,0,5,4,0,6,-6,6]);r(5,-9,3,3,'#abde2c');r(2,1,4,2,'#fffcab');r(-3,4,5,1,'#fff8a5');r(-11,1,3,3,ink);
  c.restore()
}
function crate(c,x,y){
  const {r,p,l}=pens(c);x=Math.round(x)-19;y=Math.round(y)-38;c.save();c.translate(x,y);c.lineJoin='round';
  r(0,0,38,38,ink);r(2,2,34,34,'#9c4325');r(4,4,30,28,'#72322a');
  for(let i=6;i<30;i+=7){r(i,7,6,25,'#b45622');r(i+2,7,2,24,'#d16a26')}
  for(let flip of [0,1]){let a=flip?30:7,b=37-a;l('#77312a',7,[a,8,b,31]);l('#f19438',4,[a,7,b,30]);l('#ffc75d',1,[a,6,b,29])}
  for(const i of [2,31]){r(2,i,34,5,'#e27b2c');r(2,i,34,1,'#ffdf8c');r(i,2,5,34,'#e4933c');r(i,3,1,32,'#ffc860')}
  r(2,2,34,3,'#ffcb62');r(2,35,34,1,'#ad522c');
  for(let a of [2,30])for(let b of [2,30]){r(a,b,6,6,'#63313a');r(a,b,6,4,'#ab7360');r(a,b,6,1,'#f6d296');r(a+2,b+2,2,2,'#342339')}
  c.restore()
}
function stump(c,x,y){
  c.save();c.translate(Math.round(x),Math.round(y));const {r,e,p}=pens(c);
  p('#8e4427',[-21,-1,-15,-10,-14,-20,-19,-25,-18,-29,-14,-29,-11,-25,-11,-40,11,-40,13,-26,18,-31,21,-29,15,-20,14,-9,20,-2],ink,2.6);
  r(-9,-36,5,28,'#df7b2a');r(-1,-33,4,25,'#e99439');r(7,-31,2,17,'#511f29');r(-2,-20,6,6,'#71392b');r(0,-18,2,3,'#442337');
  e(0,-40,13,5,'#ffca6b',ink,2);e(0,-40,7,2,'#f7ac42','#a6531e',1);
  p('#4a9a2d',[-16,-6,-21,-10,-16,-11,-10,-7,-9,-12,-4,-7,-4,-2,-18,-2],ink,1.5);
  p('#9edc34',[-19,-9,-13,-8,-8,-3,-9,-10,-5,-5,-5,-2,-11,-3]);r(10,-8,4,7,'#ffe0a2');e(12,-9,6,4,'#f8493b',ink,1.6);r(10,-12,3,2,'#fff0be');
  c.restore()
}
function star(c,x,y,n,col='#fff8b5'){
  const {r}=pens(c);r(x-n,y,n*2+1,1,col);r(x,y-n,1,n*2+1,col);if(n>=3)r(x-1,y-1,3,3,col)
}
window.Art={pens,monkey,banana,crate,stump,star,ink};
})();
