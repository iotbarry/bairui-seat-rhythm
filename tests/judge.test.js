require('../public/judge.js');
// Retain the short synthetic chart for slow-mode tolerance and fuzz checks.
const cues=[[8,10.667],[18.667,20.667],[29.333,32],[40,42],[50,52],[60,62],[80,81.6],[88,89.6],[96,97.6],[104,105.6]];
let tests=0;
function eq(actual,expected){
  tests++;
  if(JSON.stringify(actual)!==JSON.stringify(expected)){
    throw Error('expected '+JSON.stringify(expected)+' got '+JSON.stringify(actual));
  }
}
function run(n=10) {
  const j=new Judge(cues);
  for(let i=0;i<n;i++){
    const [s,e]=cues[i];
    j.step(s-.7);
    j.input(s+.15,true);
    j.input(s+.25,true);
    j.step(e);
    eq(j.hits,i);
    j.input(e+.14,false);
    j.input(e+.16,false);
    eq(j.hits,i+1);
    eq(j.passed,i+1>=6);
  }
  j.step(120);
  eq(j.hits,n);eq(j.combo,n===10?10:0);eq(j.best,n);eq(j.passed,n>=6);
  eq(j.results,cues.map((_,i)=>i<n?1:-1));
}
for(let n=0;n<=10;n++)run(n);
{
  const j=new Judge(cues);
  j.input(8,true);j.cancel(10.667);j.input(10.667,false);
  eq(j.hits,0);eq(j.down,false);eq(j.results[0],-1);
  j.cancel(15);
  j.input(18.667,true);j.input(20.667,false);
  eq(j.hits,1);eq(j.combo,1);
  j.input(29.333,true);j.input(29.35,false);
  j.input(29.36,true);j.input(32,false);
  eq(j.hits,1);eq(j.combo,0);eq(j.best,1);
  j.input(40,true);j.input(42,false);j.input(50,true);j.input(52,false);
  j.step(75);
  eq(j.combo,0);eq(j.best,2);
  j.input(80,true);j.input(90,false);eq(j.hits,3);
  j.input(96-.35,true);j.input(97.6+.55,false);eq(j.hits,4);
  j.input(104-.351,true);j.input(105.6,false);eq(j.hits,4);
}
{
  const j=new Judge(cues);j.input(2,true);
  for(let t=3;t<=116;t+=.082){j.input(t,true);j.step(t)}
  j.input(117,false);eq(j.hits,0);eq(j.down,false);eq(j.passed,false);
}
{
  const j=new Judge(cues);
  j.input(NaN,true);j.step(Infinity);j.input(null,true);j.input(8,1);
  eq(j.down,false);eq(j.results[0],0);
  j.input(8,true);j.step(10.4);j.input(7,false);eq(j.down,false);eq(j.hits,0);
}
{
  const j=new Judge(cues);
  for(let k=0;k<10;k++){
    const [s,e]=cues[k];
    j.input(s+.60,true);j.input(e+.60,false);
  }
  j.step(120);eq(j.results,[1,1,1,1,1,1,-1,-1,-1,-1]);
}
let random=837241;
const rand=()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<500;i++){
  const j=new Judge(cues);let previous=0;
  for(let t=0; t<120; t+=rand()*2){
    if(rand()<.1)j.cancel(t);
    else if(rand()<.8)j.input(t,rand()>.5);
    else j.step(t);
    eq(j.hits, j.results.filter(x=>x===1).length);
    eq(j.combo<=j.best&&j.best<=j.hits&&j.hits<=10&&previous<=j.hits,true);
    eq(j.message.length<=6,true);previous=j.hits;
  }
  j.step(120);eq(j.results.includes(0),false);
}
// Score the actual 60-cue chart shared by the desktop game and its web edition.
globalThis.window=globalThis;
require('../public/stage.js');
eq(Rush.tempo,[156,168,180]);
eq(Rush.notes.length,60);
eq(Rush.goal,45);
for(const n of [0,1,19,20,21,39,40,41,44,45,46,59,60]){
  const j=new Judge(Rush.notes);
  for(let i=0;i<n;i++){
    const [s,e]=Rush.notes[i];
    j.input(s+.08,true);
    j.input(s+.09,true);
    eq(j.hits,i);
    j.input(e+.08,false);
    eq(j.hits,i+1);
  }
  j.step(120);
  eq(j.results,Rush.notes.map((_,i)=>i<n?1:-1));
  eq(j.passed,n>=45);eq(j.best,n);eq(j.combo,n===60?60:0);
}
console.log(tests+' checks passed');
