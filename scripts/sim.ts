// Balance check: plays many levels with simple bots and fails if the game stops being fair.
//   idle  - never touches the screen: must NOT survive reliably
//   dodge - steers around obstacles and towards nests: must survive
//   tuck  - dodge + hides in the shell when the tail is threatened: must lose fewer hatchlings than dodge
import assert from 'node:assert/strict';
import { World, W } from '../src/world.ts';

type Mode = 'idle' | 'dodge' | 'tuck';

function playLevel(level: number, mode: Mode) {
  const w = new World();
  w.tutorial = false; w.resize(780); w.newGame();
  for (let i = 1; i < level; i++) { w.dist = w.len; w.update(1 / 60); w.timer = 0; w.nextLevel(); }
  w.lives = w.maxLives = 3;
  let hits = 0, lost = 0, frames = 0;
  while (w.state === 'play' && frames++ < 40000) {
    if (mode !== 'idle') {
      let threat;
      for (const o of w.obs) {
        if (o.wait > 0 || o.pickup || o.y > w.ty + 20 || o.y < w.ty - 240) continue;
        if (o.w > W) { if (o.y > w.ty - 30) w.tuck(); continue; }
        const half = o.w ? o.w / 2 : o.r;
        if (Math.abs(o.x - w.x) < half + 30 && (!threat || o.y > threat.y)) threat = o;
      }
      if (threat) {
        const half = (threat.w ? threat.w / 2 : threat.r) + 34, left = threat.x - half, right = threat.x + half;
        // a mover is dodged by slipping behind it, not by racing it to the wall
        const goLeft = threat.vx ? threat.vx > 0 : right > 340 || (left >= 20 && w.x < threat.x);
        w.tx = Math.max(20, Math.min(W - 20, goLeft ? left : right));
      } else {
        const nest = w.obs.filter(o => o.kind === 'nest' && o.y < w.ty).sort((a, b) => b.y - a.y)[0];
        if (nest) w.tx = nest.x;
      }
      if (mode === 'tuck') for (const o of w.obs) {
        if (!o.mover || o.fed || o.wait > 0) continue;
        for (let i = 0; i < w.brood; i++) if (Math.hypot(o.x - w.fol[i].x, o.y - w.fol[i].y) < o.r + 22) w.tuck();
      }
    }
    w.update(1 / 60);
    for (const ev of w.events.splice(0)) {
      if (ev.type === 'hit' || ev.type === 'death') hits++;
      if (ev.type === 'lost') lost++;
    }
  }
  return { survived: w.state === 'win', hits, lost, delivered: w.state === 'win' ? w.delivered : 0 };
}

const N = 200, table: Record<string, { survive: number; hits: number; lost: number; delivered: number }> = {};
for (const level of [1, 3, 5]) for (const mode of ['idle', 'dodge', 'tuck'] as Mode[]) {
  const sum = { survive: 0, hits: 0, lost: 0, delivered: 0 };
  for (let i = 0; i < N; i++) {
    const r = playLevel(level, mode);
    sum.survive += Number(r.survived); sum.hits += r.hits; sum.lost += r.lost; sum.delivered += r.delivered;
  }
  table[`L${level} ${mode}`] = { survive: sum.survive / N, hits: sum.hits / N, lost: sum.lost / N, delivered: sum.delivered / N };
}
console.table(table);

assert(table['L3 idle'].survive < 0.25, 'level 3 must not be winnable without touching the screen');
for (const level of [1, 3, 5]) {
  assert(table[`L${level} dodge`].survive > 0.75, `level ${level} must be winnable by steering`);
  assert(table[`L${level} tuck`].lost < table[`L${level} dodge`].lost, `the shell must protect the tail on level ${level}`);
}

// the first-run tutorial must introduce every rule and still end in the sea
const w = new World();
w.resize(780); w.newGame();
const said: (string | undefined)[] = [];
for (let i = 0; i < 40000 && w.state === 'play'; i++) {
  w.lives = 3;
  w.update(1 / 60);
  for (const ev of w.events.splice(0)) if (ev.type === 'say') said.push(ev.key);
}
assert.deepEqual(said, ['tutSteer', 'tutNest', 'tutDodge', 'tutShells', 'tutCrab', 'tutGo']);
assert.equal(w.state, 'win');
assert.equal(w.tutorial, false);
assert.equal(w.choices.length, 3);
console.log('sim ok');
