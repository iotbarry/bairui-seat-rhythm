/* Rear view of the seated avatar and a chrysanthemum made of separate whorls.
   The two drawings use the same normalized signal as the strength meter. */
(() => {
const {pens,banana,star,ink}=Art;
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

function desk(c,k,t){
 c.clearRect(0,0,c.canvas.width,c.canvas.height);
 drawOfficeChair(c,240,240,480,k,t)
}
function flower(c,k,t){
  c.clearRect(0,0,112,112);const {e,l,p,r}=pens(c);const cy=55+Math.round(4*k);
  c.save(); c.translate(56,cy);c.lineJoin='round';
  for(const d of [-1,1]){
    c.save();c.scale(d,1);
    p('#208c56',[4,32,15,12,34,9,32,14,48,13,43,25,38,25,41,29,29,39,20,38,15,42,2,39],'#082d33',2);
    p('#6ad85a',[9,36,20,23,30,20,28,23,42,17,28,30,21,30]);
    l('#afd957',1,[4,39,22,27,37,22]);c.restore()
  }
  c.save();c.globalAlpha=.09+.09*k;e(0,0,45-13*k,45-13*k,'#ffbd43');c.restore();
  l('#083b37',7,[0,36,1,16,0,-5]);l('#6bba49',4,[0,36,1,16,0,-5]);
  for(const d of [-1,1]){
    c.save();c.scale(d,1);
    p('#278050',[0,21,9,15,20,2,16,16,7,24,0,26],'#153d35',1);
    p('#9cdb40',[0,21,12,14,18,6,11,18]);c.restore()
  }
  for(let ring=0;ring<5;ring++){
    const n=18-ring*2,base=46-ring*7.6;
    for(let i=0;i<n;i++){
      c.save();let a=(i+ring*.42)*Math.PI*2/n+.02*Math.sin(t*1.5);
      const x=base*(1-k*.56)*Math.cos(a),y=base*(1-k*.42)*Math.sin(a)-k*(12-ring*2);
      c.rotate(Math.atan2(y,x)+Math.PI/2);
      let h=Math.max(4,Math.hypot(x,y)+(i%2?1:-1)),w=(8-ring*.95)*(1-.34*k);
      const col=['#ebb337','#ffcb31','#ffe259','#fff388','#ffce27'][ring];
      const rim=['#a45a19','#c17b13','#db8920','#f39e17','#c9780c'][ring];
      p(col,[0,2,-w*.59,-h*.40,-w,-h*.77,-w*.75,-h*.94,0,-h,w*.65,-h*.94,w,-h*.77,w*.42,-h*.44],rim,1.2);
      p('#fff5a5',[-w*.72,-h*.77,-w*.45,-h*.91,0,-h*.96,w*.43,-h*.88,0,-h*.78,-w*.52,-h*.46]);
      p('#ed951a',[0,0,w*.28,-h*.57,w*.52,-h*.46]);c.restore()
    }
  }
  e(0,-5*k,7-k*3,7-k*3,'#c56b12','#ffdf47',1);
  e(0,-2-5*k,5-k*2,4-k*2,'#f89f15');
  for(let i=0;i<6;i++)r(Math.cos(i)*4-1,Math.sin(i)*4-5*k-2,2,2,'#fff16c');
  if(k>.4){for(let i=0;i<6;i++)star(c,Math.round(Math.cos(i+t*.2)*32),Math.round(Math.sin(i+t*.2)*33)-9,1+Math.round(k))}
  c.restore()
}
function strength(s){
  if(s.state!=='ready')return 0;
  if(s.mode==='digital')return s.digital?1:0;
  const direction=s.mode==='auto'?s.direction:s.mode==='fall'?-1:1;
  const change=(s.raw-s.baseline)*direction;
  return Math.min(1,Math.max(0,(change-Math.min(7,s.threshold*.1))/(s.threshold*1.5-Math.min(7,s.threshold*.1))))
}
window.Linkage={desk,flower,strength}
})();
