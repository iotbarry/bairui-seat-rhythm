const test=require('node:test'), assert=require('node:assert/strict');
global.window=global;require('../public/runner.js');
for (const [w,h] of [[285,505],[320,440],[510,315],[624,290],[820,265]]) {
  test('Playable to maximum speed at '+w,()=>{
    const sim=new Runner(()=>{});sim.view(w,h);sim.start(true);
    let complete=0;
    for(let k=0;k<120*95;k++){
      let o=sim.chunks.find(o=>!o.done);
      if((o.x-sim.x)/sim.speed<=.401&&o.x>sim.x&&!sim.y)sim.jump();
      sim.step(1/120);
      assert.equal(sim.state,'run');
      // The last banana can be behind the box. Only score a completed arc
      // once the entire arc has crossed the runner, even at the time limit.
      const group=sim.chunks.find(c=>c.id===complete);
      if(group&&group.x+group.fruit[2].offset<sim.x-29){
        assert.ok(group.fruit.every(f=>f.taken));
        complete++;
      }
    }
    assert.ok(sim.passed>46);assert.ok(sim.pace===1);assert.ok(complete>=sim.passed-1);assert.ok(sim.fruit>=complete*3);
    assert.equal(sim.points,sim.passed*10+sim.fruit*2)
  })
}
test('No input, collision, pause, restart and score reset',()=>{
  const sim=new Runner(()=>{});sim.start();sim.state='pause';sim.step(2);assert.equal(sim.distance,0);
  sim.state='run';for(let i=0;i<310;i++)sim.step(1/120);assert.equal(sim.state,'over');
  assert.equal(sim.jump(),false);sim.start(true);sim.step(.02);assert.ok(sim.y>0);sim.jump();assert.equal(sim.jumps,1);
  sim.reset();assert.equal(sim.state,'home');assert.equal(sim.points,0)
});
