(function(){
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
function headline(str,y,size,color=W,maxw=635){
 pos(360,y,0,1,()=>{c.transform(1,0,-.108,1,0,0);txt(str,1,6,size,'#060d20','center',9,0,maxw);txt(str,0,0,size,color,'center',1.5,0,maxw)})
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
function track(t,k,active,pulse,manual=false){
 let col=C[k],b=(t-[8,40,80][k])*[1.5,2,2.5][k],y0=473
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
 for(let i=notes.length-1;i>=0;i--){
  let [on,off]=notes[i],lead=[4.5,3.7,3.2][k],d=1-(on-t)/lead,e=1-(off-t)/lead
  if(d<0||e>=1)continue
  d=clamp(d)**1.5;e=clamp(e)**1.5
  let color=t<on?G:'#ffd233'
  poly([[x(-.41,e),y(e)],[x(.41,e),y(e)],[x(.41,d),y(d)],[x(-.41,d),y(d)]],grad(y(e),y(d)+1,'#ffc43b33','#ffb116ad'))
  for(let j of [-1,1])line(x(.41*j,e),y(e),x(.41*j,d),y(d),G,2+2*d)
  if(e>.12){box(x(-.48,e),y(e)-7*e,(21+301*e)*.96,13*e,M,6)}
  let w=32+299*d,h=7+47*d
  glow(360,y(d),w*.8,'#ffa6137d',.38);box(360-w/2,y(d)-h/2,w,h,color,9*d+2,'#fffbe4',1+d*2)
  if(d>.66)txt(t<on?(manual?'按 下':'轻 提'):'轻 轻 保 持',360,y(d),8+d*23,'#422004')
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
 let k=t<40?0:t<80?1:2,beat=(t-[8,40,80][k])*[1.5,2,2.5][k],p=pow(1-frac(beat),3),col=C[k],j=o.judge,level=j?clamp(o.level||0):demo(t)
 let index=notes.findIndex(n=>t<n[1]);if(index<0)index=10
 let up=index<10&&notes[index][0]<=t,remain=index<10?(notes[index][up?1:0]-t):112-t
 let cup=t>=72&&t<77.3,go=t<8,finish=t>=112,manual=!!j&&o.mode==='D'
 bg(k,t,1+level*.026)
 if(!finish)track(t,k,up,p,manual)
 stars(t,k,.86*level)
 if(finish){
  let f=t-112;box(0,0,720,H,grad(0,H,'#03092239','#180d1b44','#070d21ef'))
  for(let i=0;i<10;i++)burst(f,i*.77,75+rnd(i)*540,210+rnd(i+52)*530,G)
  monkey(360,590+17*sin(f*2.1)-42*ease(f*1.5),474+31*ease(f),t,.8,-.08+.04*cos(f))
  txt('程序猿白瑞   /   工位节奏挑战',360,140,24,G,'center',4)
  headline(j?(j.passed?'挑战通关！':'挑战结束'):'跟练结束',243,83,W)
  headline(j?'命中 '+j.hits+' / 10 组':'准点下班！',868,69,G)
  txt(j?'最佳连击  '+j.best+'     ·     节奏成绩':'今天这班，就上到这儿。',360,959,34,W,'center',6)
  txt('彻底放松  ·  正常呼吸',360,1023,26,M,'center',5)
  if(!j)txt('在工位悄悄提肛，惊艳所有人',360,1115,24,'#ddedff','center',3)
  return
 }
 let a=120-Math.floor(t)
 txt('0'+(k+1)+'   /   '+names[k],48,53,19,col,'left',4)
 txt(lv[k],46,103,44,W,'left',5)
 txt((j?'设备挑战':o.mock?'玩法演示':'跟练示范')+'   ·   '+[90,120,150][k]+' BPM',654,52,18,W,'right',4)
 txt(num(floor(a/60))+':'+num(a%60),655,105,49,W,'right',4,1)
 for(let i=0;i<3;i++){
  let w=195,xx=48+i*203
  box(xx,145,w,5,'#d3e5ff54',2)
  box(xx,145,w*clamp((t-[0,40,80][i])/40),5,C[i],2)
 }
 flower(360,319,127+p*3,level,t)
 for(let [on,off] of notes){burst(t,on,360,901,G);burst(t,off,360,320,M)}
 let roller=up?G:M
 if(!cup)monkey((go?119:151)+17*sin(t*.9),810+9*sin(t*3)-level*61,135+level*20,t,.15+level*.85,-.11+.06*sin(t*1.3))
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
    headline('在工位悄悄提肛',557,59)
    headline('惊艳所有人',637,74,G)
    txt(manual?'听到轻提就用手按，放松就松手':j?'信号跟拍  ·  收放都踩准才得分':'花合轻提  ·  花开就放松',360,737,31,W,'center',7)
    txt('坐稳，正常呼吸，不适就停',360,804,25,M,'center',6)
   }else{
    headline(String(Math.ceil(8-t)),609,143,G);txt('准备起飞',360,722,31,W,'center',7)
   }
 }else{
   let phrase=up?'轻 提':(index===10?'放 松':(remain<=2.02&&t>11?'准 备':'放 松'))
   let titleColor=up?G:phrase==='准 备'?W:M
   headline(manual?(up?'按 住':phrase==='放 松'?'松 手':phrase):phrase,559,89+3*p,titleColor)
   let sub=up?'轻轻向上提，别憋气':(index===10?'肩膀也放轻松':(phrase==='准 备'?'保持放松，等金条到线':'自然呼吸，完全放松'))
   txt(manual?(up?'手指轻按，等提示松手':index===10?'手指放松':phrase==='准 备'?'手指悬空，等金条到线':'手指离开开关垫'):sub,360,633,26,W,'center',6)
   if(j&&t-j.at<1.4&&j.message)txt(j.message,360,736,41,G,'center',7)
   else if(up)ring(360,319,144,G,5,-pi/2,-pi/2+tau*clamp(remain/(notes[index][1]-notes[index][0])))
 }
 let step=cup?'临时加会  ·  休息一下':(index===10?'本轮结束   /   休息':up?'距放松  '+remain.toFixed(1)+' 秒':'距轻提  '+remain.toFixed(1)+' 秒')
 txt(manual?step.replace('距放松','距松手').replace('距轻提','距按下'):step,360,969,33,up?G:W,'center',5)
 for(let i=0;i<10;i++){
  let x=115+i*54,done=t>=notes[i][1],res=j&&j.results[i]
  box(x-19,1013,38,9,j?(res===1?G:res===-1?'#ff8376':'#c3e3ff50'):done?col:'#c3e3ff50',4)
  if(i===index)box(x-19,1013,38*clamp(1-remain/(up?notes[i][1]-notes[i][0]:8)),9,G,4)
 }
 txt(j?'命中 '+j.hits+' 组    /    连击 '+j.combo+'    /    '+(o.mode==='D'?'开关':'坐垫信号 '+Math.round(level*100)+'%'):(o.mock?'互动演示  ·  模拟信号':'第 '+Math.min(10,index+1)+' / 10 组    ·    量力而行，不适就停'),360,1069,23,W,'center',4)
 if(!j&&!o.mock)txt('程序猿白瑞   /   两分钟工位挑战',360,1166,18,'#c2d6e3ab')
 for(let t0 of [40,80])opacity(.42*(1-clamp(abs(t-t0)/.26)),()=>box(0,0,720,H,'#ffe5b3'))
}
return {render,bg,glow,box,txt,line,ring,poly,dot,headline,flower,monkey,stars,pos,paint,opacity,burst,track,grad,demo}
}
globalThis.Rhythm={Stage,notes,C,G,M,W,deep,num,clamp,ease,lv,names}
})()

