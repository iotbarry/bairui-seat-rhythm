/* Tiled rainforest layers. Each is baked once per viewport; animated water, birds and motes are drawn above them. */
(() => {
const {pens,star}=Art;
function tile(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function rng(seed){return (a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*(b-a)+a)}}
function make(w,h,g){
  const W=Math.max(w+4,680),rand=rng(118);
  const bake=(width,height,fn)=>{let b=tile(width,height),c=b.getContext('2d');fn(c,pens(c));return b};
  function fan(c,x,y,d,s,a,b){
    const {p,l}=pens(c);c.save();c.translate(x,y);c.scale(s*d,s);
    p(a,[0,0,6,-10,13,-16,30,-24,28,-20,38,-22,48,-21,60,-16,56,-16,67,-11,73,-2,79,8,65,0,62,-5,63,-1,50,-6,44,-12,46,-6,34,-8,31,-13,30,-8,17,-7,15,-10,12,-4]);
    p(b,[1,-1,10,-12,27,-20,34,-19,31,-17,40,-19,51,-17,63,-10,54,-12,45,-13,25,-12,12,-7]);l(b,1,[8,-5,32,-14,55,-12,70,-4]);c.restore()
  }
  function tree(c,x,y,s,light){
    const {l,p}=pens(c);c.save();c.translate(x,y);c.scale(s,s);const a=light?'#206565':'#103747',b=light?'#39906c':'#1b664e';
    p(a,[-15,2,-9,-33,-9,-59,-3,-85,10,-106,15,-104,4,-78,-2,-52,0,-29,3,2]);
    l(b,2,[13,-103,2,-77,-4,-52,-1,-18]);
    c.translate(12,-103);
    for(const f of [[-1,-.64,.72],[1,-.67,.75],[-1,.03,.9],[1,.08,.96],[-1,.72,.78],[1,.73,.8]]){
      c.save();c.rotate(f[0]*f[1]);fan(c,0,0,f[0],f[2],a,b);c.restore()}
    c.restore()
  }
  function bloom(c,x,y,s){
    const {e,r}=pens(c);
    for(let a=0;a<6.2;a+=1.26)e(x+Math.cos(a)*s,y+Math.sin(a)*s,s*.73,s*.83,'#d9344e');
    for(let a=0;a<6.2;a+=1.26)e(x+Math.cos(a)*s*.8,y+Math.sin(a)*s*.8,s*.63,s*.63,'#ff8161');
    e(x,y,s*.62,s*.64,'#fff497')
  }
  function leaves(c,x,y,n,col,m){
    const {p,e,l}=pens(c);
    for(let i=0;i<n;i++){
      c.save();c.translate(x+rand(-5,6),y+rand(-2,3));c.rotate(rand(-152,153)/100);let d=rand(10,24)*m;
      p(col[0],[0,0,-d*.24,-d*.4,-d*.15,-d*.74,2,-d,d*.23,-d*.61,d*.18,-d*.31]);p(col[1],[0,0,-d*.19,-d*.4,-d*.12,-d*.72,1,-d+1]);c.restore()
    }
  }
  const sky=bake(w,h,(c,{e,r,p})=>{
    let sky=c.createLinearGradient(0,0,0,g);[[0,'#2189b8'],[.3,'#5fd8d1'],[.66,'#fff2aa'],[1,'#ffc76c']].forEach(([v,col])=>sky.addColorStop(v,col));r(0,0,w,h,sky);
    let X=w*.71,Y=g*.39;
    e(X,Y,67,67,'#fffdaa30');e(X,Y,50,50,'#fff6ad51');e(X,Y,35,35,'#fffccb');
    for(let a=0;a<10;a++){c.save();c.translate(X,Y);c.rotate(a*.628+.04);p('#fffcc323',[-4,25,-56,370,36,370,4,26]);c.restore()}
    for(let i=0;i<13;i++){
      let x=rand(-45,w+8),y=rand(20,Math.round(g*.55)),s=rand(5,12);
      for(let j=0;j<9;j++){const dy=rand(0,j===4?20:11),len=rand(6,20);r(x+j*s,y-dy,len,dy+2,'#fffadcb0');r(x+j*s,y-dy-2,len,3,'#fffee1')}
      r(x+8,y+7,s*7,2,'#fff8d1ad')
    }
  });
  const far=bake(W,g,(c,{r,p,e,l})=>{
    for(let i=0;i<2;i++)for(let x=-10;x<W+40;){
      let y=g*(i?.58:.48)+rand(-22,28),k=rand(35,84),a=i?'#62b89c':'#8dcead',b=i?'#8ac79d':'#b7dcab';
      p(a,[x-k*1.7,g,x-k*.7,y+26,x-k*.38,y+19,x-k*.25,y+6,x-5,y,x+10,y,x+23,y+16,x+43,y+22,x+2*k,g]);p(b,[x-7,y+1,x+9,y+1,x+23,y+16,x+32,y+20,x+55,y+53,x+25,y+38,x+28,y+44,x+12,y+30,x+7,y+12]);x+=k
    }
    const x=Math.round(w*.795),y=Math.round(g*.58);
    for(let j=0;j<6;j++){
      let n=48-j*6,Y=y-j*7;r(x-n,Y,n*2,10,'#348d80');r(x-n,Y,n*1.2,7,'#79b887');r(x-n-2,Y-2,n*2+4,3,'#aacf83');r(x-n-2,Y+1,n*2+4,2,'#408e74');
      r(x-5-j,Y,10+j,8,'#498977');r(x-3-j,Y,8+j,2,'#bbd686')
    }
    r(x-11,y-52,23,17,'#488e78');r(x-11,y-52,14,17,'#88b775');r(x-5,y-49,7,11,'#2b6f72');r(x-14,y-55,29,4,'#428778');r(x-11,y-58,23,3,'#a3cb79');r(x-7,y-61,15,3,'#5b9e7d');r(x-3,y-67,6,6,'#548d72');r(x-5,y-68,10,2,'#e8dc7e');
    for(let i=0;i<26;i++){
      let X=rand(0,W),Y=rand(y+6,y+34),s=rand(5,20);r(X,Y,3,g-Y,'#368e81');e(X,Y,s,s*.65,'#4da075');r(X-4,Y-5,9,2,'#8bbc69')
    }
    for(const [a,b] of [[-.05,.32],[.59,1.1]]){
      let L=Math.floor(w*a),R=Math.floor(w*b);
      if(b>1)R=W+10;
      for(let j=L;j<R;j+=16){let v=Math.round(g*.62)+rand(-5,8);
        r(j,v,18,g-v,'#2b8981');r(j+2,v,6,rand(25,54),'#55aca0');r(j+10,v,4,g-v,'#247b79');
        e(j+8,v,17,8,'#359673');r(j-4,v-6,20,3,'#71b76a')}
    }
    r(0,g-36,W,36,'#54c8b1');
    for(let i=0;i<120;i++)r(rand(0,W),rand(g-35,g-8),rand(3,27),1,i%3?'#91e2bc':'#dbf9bb')
  });
  const falls=[[.21,29],[.265,10],[.65,14],[.86,40]];
  function water(c,x,n,t){
    const {r,e}=pens(c),y=Math.floor(g*.64),b=g-33;
    r(x,y,n,b-y,'#8fe7cf');r(x,y,n,2,'#f4ffd7');
    for(let i=0;i<n;i+=3){
      let h=b-y-3;r(x+i,y,2,h,i%2?'#5dd1bf':'#c5f7df');
      r(x+i,y+(Math.floor(t*55)+i*53)%(h-12),1,11,'#f4ffdd')
    }
    for(let i=0;i<=n;i+=5)e(x+i,b-2+2*Math.sin(i+t*6),6,5,'#c6fae0');
    r(x-9,b,n+20,2,'#ecffd7')
  }
  const middle=bake(W,g,(c,{p,e,r})=>{
    for(let x=0;x<W;x+=9){
      let y=g-14+Math.sin(x*.078)*7;
      e(x,y+6,rand(13,22),rand(7,17),'#249575');e(x,y+10,15,11,'#12765a');
      if(rand(0,10)<6)leaves(c,x,y+9,6,['#198362','#4cbb65'],.78);
    }
    tree(c,w*.11,g,1.09,true);tree(c,w*.93,g,1.33,true);tree(c,w*.035,g,.8,false);
    for(let i=0;i<W;i+=11)if(Math.cos(i*.037)>-.35)leaves(c,i,g+3,8,['#105555','#228b59'],rand(7,14)/10);
  });
  const canopy=bake(w,h,(c,{p,e,r,l})=>{
    for(const right of [false,true]){
      c.save();if(right){c.translate(w,0);c.scale(-1,1)}
      const n=Math.min(1.18,w/600);c.scale(n,1);
      p('#123442',[0,0,18,0,48,47,22,98,9,g-67,24,g,0,g]);
      p('#1f5850',[10,0,27,26,34,58,12,102,5,g-75,4,105,18,57]);
      for(let j=0;j<5;j++){
        let x=21+rand(0,140),end=rand(34,Math.floor(g*.48));l('#124842',2,[x+1,0,x-5,30,x,end-6,x-3,end]);
        for(let k=22;k<end;k+=10){let d=k%3?1:-1; p(k%4?'#25824c':'#175c46',[x-1,k,x+d*9,k+2,x+d*5,k+9,x,k+5])}
      }
      for(let i=-43;i<190;i+=14){
        let v=68-i*.47+rand(-12,10);e(i,v-45,43,50,'#153f42');
        leaves(c,i,v-5,7,['#164b44','#286b45'],1.15)
      }
      for(let i=-16;i<195;i+=19){let y=48-i*.33;leaves(c,i,y,8,['#0c2e39','#105242'],1.65)}
      for(let j=0;j<4;j++){c.save();c.translate(-12,j*17+30);c.rotate(.21+j*.16);fan(c,0,0,1,1.7-j*.15,'#103844','#17604d');c.restore()}
      for(let k=0;k<5;k++){let x=rand(11,113),y=rand(5,51);bloom(c,x,y,rand(2,5))}
      for(let j=0;j<5;j++){leaves(c,j*9,g+4,12,['#093d3b','#1d7347'],1.75-j*.22)}
      bloom(c,17,g-22,5);bloom(c,32,g-11,3);
      c.restore()
    }
  });
  const dirt=bake(W,h-g+5,(c,{r,e,p})=>{
    r(0,0,W,h-g+5,'#372034');
    for(let k=0;k<4;k++)for(let x=-5;x<W;){
      const y=k*12+6,b=rand(12,30),dark=k>1;r(x,y,b-1,11,dark?'#713536':'#98402a');r(x,y,b-4,8,dark?'#833932':'#bf582d');r(x+3,y+2,5,1,'#e48136');r(x+2,y+2,1,3,'#e48136');x+=b}
    for(let x=0;x<W;x+=4){
      let k=rand(7,13)+Math.floor(3*Math.cos(x*.09));r(x,0,5,k+3,'#492331');r(x,0,5,k,'#206042');r(x,0,5,k-3,'#569633');r(x,0,5,rand(2,6),'#a7d832')}
    r(0,0,W,2,'#eeff77');
    for(let i=0;i<W;i+=8)r(i,1,rand(1,6),2,'#cef145');
    for(let x=0;x<W;x+=13){
      let y=h-g+12+Math.cos(.06*x)*5;leaves(c,x,y,8,['#0e3838','#196047'],1.23);
      if(rand(0,9)===0)bloom(c,x,y-13,3)
    }
  });
  const tileLayer=(c,layer,k,y=0)=>{const x=-Math.floor(k%W);c.drawImage(layer,x,y);c.drawImage(layer,x+W,y)};
  return (c,t,d)=>{
    c.drawImage(sky,0,0);tileLayer(c,far,d*.06);
    for(let [x,n] of falls)water(c,((Math.round(w*x)-Math.floor(d*.06))%W+W+80)%W-80,n,t);
    const {p,r,l}=pens(c);
    for(let i=0;i<4;i++){let x=Math.floor((w*2.18+i*16-(t*8%w))%w),y=Math.round(g*.34+Math.sin(i*1.2)*8+Math.sin(i+t*2)*3);const f=Math.round(2*Math.cos(i+t*5));l('#316f70',1.3,[x-4,y-f,x,y+1,x+4,y-f])}
    tileLayer(c,middle,d*.31);c.drawImage(canopy,0,0);
    for(let i=0;i<24;i++){let x=Math.floor((50000*w+i*141.99-d*.41-t*6)%w),y=100+Math.round((i*47)%(g-110)+6*Math.sin(i+t*2));if(Math.sin(i*8+t*2)>.25)star(c,x,y,i%3===2?1:0,'#fffdb0')}
    tileLayer(c,dirt,d,g)
  }
}
window.Jungle=make;
})();
