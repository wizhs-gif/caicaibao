import test from 'node:test';
import assert from 'node:assert/strict';
import { ReplayController } from '../src/presentation/ReplayController.js';

const recording = () => ({ events: [{id:'a',tick:0},{id:'b',tick:2},{id:'c',tick:10}], frames: [{tick:0,characters:[]},{tick:2,characters:[]},{tick:10,characters:[]}], result:{tick:10,winner:'blue'} });
test('pause stops the playback clock and resumed playback preserves event order', () => {
  const seen=[]; const replay=new ReplayController(recording(), {onEvent:e=>seen.push(e.id)});
  replay.play(); replay.advance(200); replay.pause(); replay.advance(900);
  assert.equal(replay.tick,2); assert.deepEqual(seen,['a','b']);
  replay.play(); replay.advance(800); assert.deepEqual(seen,['a','b','c']);
});
test('all playback speeds finish with the same events and result', () => {
  for (const speed of [0.5,1,2,4]) {const data=recording();const before=JSON.stringify(data);const seen=[];
    const replay=new ReplayController(data,{onEvent:e=>seen.push(e.id)});replay.setSpeed(speed);replay.play();
    for(let i=0;i<20;i++) replay.advance(100);
    assert.deepEqual(seen,['a','b','c']);assert.equal(replay.finished,true);assert.equal(JSON.stringify(data),before);
  }
});
test('skip finishes once and subsequent animation callbacks cannot mutate results', () => {
  const data=recording();const before=JSON.stringify(data);let done=0; const seen=[];
  const replay=new ReplayController(data,{onEvent:e=>seen.push(e.id),onEnd:()=>done++});
  replay.skip();replay.skip();replay.play();replay.advance(9999);
  assert.equal(done,1);assert.deepEqual(seen,['a','b','c']);assert.equal(JSON.stringify(data),before);
});
test('replay exposes the latest available frame and rejects unsupported speeds', () => {
  const replay=new ReplayController(recording());replay.play();replay.advance(450);
  assert.equal(replay.frame.tick,2);assert.throws(()=>replay.setSpeed(0));
});
