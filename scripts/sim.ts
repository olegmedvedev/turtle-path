// Balance check: plays many levels and whole runs with simple bots and fails if the game stops being fair.
//   idle  - never touches the screen: must NOT survive reliably
//   dodge - steers around obstacles and towards nests: must survive the early levels
//   tuck  - dodge + hides in the shell when the tail is threatened: must lose fewer hatchlings than dodge
// Whole runs check that looking after the brood pays off in survival, not only in score.
import assert from 'node:assert/strict';
import { World, W } from '../src/world.ts';

type Mode = 'idle' | 'dodge' | 'tuck';

function think(w: World, mode: Mode, wantNests: boolean) {
  if (mode === 'idle') return;
  let threat;
  for (const o of w.obs) {
    // the control bot steers around nests too, so it really plays without a brood
    const avoid = !o.pickup || (!wantNests && o.kind === 'nest');
    if (o.wait > 0 || !avoid || o.y > w.ty + 20 || o.y < w.ty - 240) continue;
    if (o.w > W) { if (o.y > w.ty - 30) w.tuck(); continue; }
    const half = o.w ? o.w / 2 : o.r;
    if (Math.abs(o.x - w.x) < half + 30 && (!threat || o.y > threat.y)) threat = o;
  }
  if (threat) {
    const half = (threat.w ? threat.w / 2 : threat.r) + 34, left = threat.x - half, right = threat.x + half;
    // a mover is dodged by slipping behind it, not by racing it to the wall
    const goLeft = threat.vx ? threat.vx > 0 : right > 340 || (left >= 20 && w.x < threat.x);
    w.tx = Math.max(20, Math.min(W - 20, goLeft ? left : right));
  } else if (wantNests) {
    const nest = w.obs.filter(o => o.kind === 'nest' && o.y < w.ty).sort((a, b) => b.y - a.y)[0];
    if (nest) w.tx = nest.x;
  }
  if (mode === 'tuck') for (const o of w.obs) {
    if (!o.mover || o.fed || o.wait > 0) continue;
    for (let i = 0; i < w.brood; i++) if (Math.hypot(o.x - w.fol[i].x, o.y - w.fol[i].y) < o.r + 22) w.tuck();
  }
}

function playLevel(level: number, mode: Mode) {
  const w = new World();
  w.tutorial = false; w.resize(780); w.newGame();
  for (let i = 1; i < level; i++) { w.dist = w.len; w.update(1 / 60); w.timer = 0; w.nextLevel(); }
  w.lives = w.maxLives = 3;
  let hits = 0, lost = 0, frames = 0;
  while (w.state === 'play' && frames++ < 60000) {
    think(w, mode, true);
    w.update(1 / 60);
    for (const ev of w.events.splice(0)) {
      if (ev.type === 'hit' || ev.type === 'death') hits++;
      if (ev.type === 'lost') lost++;
    }
  }
  return { survived: w.state === 'win', hits, lost, delivered: w.state === 'win' ? w.delivered : 0, seconds: frames / 60 };
}

function playRun(wantNests: boolean) {
  const w = new World();
  w.tutorial = false; w.resize(780); w.newGame();
  for (let frames = 0; w.state !== 'over' && w.level < 30 && frames < 600000; frames++) {
    if (w.state === 'win') { w.timer = 0; w.nextLevel(w.choices[0]); continue; }
    think(w, 'tuck', wantNests);
    w.update(1 / 60);
    w.events.length = 0;
  }
  return { level: w.level, score: w.score };
}

const N = 200, table: Record<string, Record<string, number>> = {};
for (const level of [1, 3, 5, 10]) for (const mode of ['idle', 'dodge', 'tuck'] as Mode[]) {
  const sum = { survive: 0, hits: 0, lost: 0, delivered: 0, seconds: 0 };
  for (let i = 0; i < N; i++) {
    const r = playLevel(level, mode);
    sum.survive += Number(r.survived); sum.hits += r.hits; sum.lost += r.lost; sum.delivered += r.delivered; sum.seconds += r.seconds;
  }
  table[`L${level} ${mode}`] = Object.fromEntries(Object.entries(sum).map(([key, v]) => [key, Number((v / N).toFixed(2))]));
}
console.table(table);

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const carers = Array.from({ length: N }, () => playRun(true)), loners = Array.from({ length: N }, () => playRun(false));
const runs = {
  'collects nests': { level: mean(carers.map(r => r.level)), score: mean(carers.map(r => r.score)) },
  'avoids nests': { level: mean(loners.map(r => r.level)), score: mean(loners.map(r => r.score)) },
};
console.table(runs);

assert(table['L1 idle'].survive < 0.6, 'level 1 must not be reliably winnable without touching the screen');
assert(table['L3 idle'].survive < 0.25, 'level 3 must not be winnable without touching the screen');
for (const level of [1, 3]) assert(table[`L${level} dodge`].survive > 0.85, `level ${level} must be winnable by steering`);
assert(table['L5 dodge'].survive > 0.6, 'level 5 must be winnable by steering');
assert(table['L10 tuck'].survive > 0.2, 'level 10 must not be a wall');
for (const level of [1, 3, 5]) {
  assert(table[`L${level} tuck`].lost < table[`L${level} dodge`].lost, `the shell must protect the tail on level ${level}`);
}
assert(runs['collects nests'].level > runs['avoids nests'].level + 0.5, 'looking after the brood must help survival, not only score');

// the first-run tutorial must introduce every rule and still end in the sea
const w = new World();
w.resize(780); w.newGame();
const said: (string | undefined)[] = [];
for (let i = 0; i < 40000 && w.state === 'play'; i++) {
  w.update(1 / 60);
  for (const ev of w.events.splice(0)) if (ev.type === 'say') said.push(ev.key);
}
assert.deepEqual(said, ['tutSteer', 'tutNest', 'tutDodge', 'tutShells', 'tutCrab', 'tutGo']);
assert.equal(w.state, 'win', 'the tutorial cannot be lost even by a player who never steers');
assert.equal(w.lives, 3);
assert.equal(w.tutorial, false);
assert.equal(w.choices.length, 3);
console.log('sim ok');

// the magnet must finish the job: a nest or shell caught from the side has to reach the turtle at any speed, not trail behind it
for (const level of [1, 5, 10]) for (const kind of ['nest', 'shell'] as const) {
  const m = new World();
  m.tutorial = false; m.resize(780); m.newGame();
  for (let i = 1; i < level; i++) { m.dist = m.len; m.update(1 / 60); m.timer = 0; m.nextLevel(); }
  m.ups.magnet = 2; m.obs.length = 0; m.events.length = 0;
  (m as unknown as { nextSpawn: number }).nextSpawn = 1e9;
  const o = (m as unknown as { add(kind: string, x: number, y: number, extra: object): { dead: boolean } }).add(kind, m.x + 90, m.ty + 5, { r: 16 });
  for (let i = 0; i < 180 && !o.dead; i++) m.update(1 / 60);
  assert(o.dead, `a magnet-pulled ${kind} must be collected on level ${level}`);
}
console.log('magnet ok');
