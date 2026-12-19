// Game rules with no rendering, so the same code runs in the browser and in the balance simulation.

export const W = 360;
export const MAX_BROOD = 8;
const TURTLE_R = 13, NEAR_MARGIN = 10, SPACING = 22;
const TUCK_TIME = 0.9, TUCK_COOLDOWN = 3.5, TUTORIAL_END = 2500;

export type Kind = 'bed' | 'crab' | 'bird' | 'shell' | 'nest' | 'cat' | 'castle' | 'rut' | 'fox';
export type UpId = 'heart' | 'magnet' | 'quick' | 'long' | 'twins' | 'pearl' | 'guard' | 'scout';
export type State = 'menu' | 'play' | 'pause' | 'win' | 'over';
export const UP_MAX: Record<UpId, number> = { heart: 2, magnet: 3, quick: 3, long: 3, twins: 1, pearl: 3, guard: 2, scout: 2 };
const UP_IDS = Object.keys(UP_MAX) as UpId[];

export interface Ob {
  id: number; kind: Kind; x: number; y: number; vx: number; vy: number; r: number;
  w: number; wait: number; near: number;
  pickup: boolean; mover: boolean; bounce: boolean; chase: boolean;
  fed: boolean; blocked: boolean; passed: boolean; dead: boolean;
}
export interface Ev { type: string; x: number; y: number; n?: number; key?: string }

const clampX = (v: number) => Math.max(20, Math.min(W - 20, v));

export class World {
  H = 640; ty = 430;
  state: State = 'menu';
  level = 1; saved = 0; score = 0; lives = 3; maxLives = 3; streak = 0;
  dist = 0; x = W / 2; tx = W / 2; t = 0; tilt = 0; held = 0;
  obs: Ob[] = []; fol: { x: number; y: number }[] = [];
  brood = 0; delivered = 0; tucked = 0; tuckCd = 0; invuln = 0; timer = 0;
  ups: Record<UpId, number> = { heart: 0, magnet: 0, quick: 0, long: 0, twins: 0, pearl: 0, guard: 0, scout: 0 };
  choices: UpId[] = [];
  events: Ev[] = [];
  best = 0; newBest = false;
  tutorial = true; seenLevel = 1;
  private hist: { d: number; x: number }[] = [];
  private nextSpawn = 0; private lastFullRut = -1e9; private guardLeft = 0;
  private tutStep = 0; private nextId = 1;

  get len() { return this.inTutorial ? 3400 : 2200 + this.level * 300; }
  get speed() { return 130 + this.level * 18; }
  get mult() { return Math.min(5, 1 + Math.floor(this.streak / 5)); }
  get tuckTime() { return TUCK_TIME + 0.3 * this.ups.long; }
  get tuckCooldown() { return TUCK_COOLDOWN * 0.75 ** this.ups.quick; }
  get inTutorial() { return this.tutorial && this.level === 1; }
  private get gap() { return Math.max(55, 120 - this.level * 8); }

  resize(H: number) { this.H = H; this.ty = H - 210; }

  newGame(replayTutorial = false) {
    if (replayTutorial) this.tutorial = true;
    this.level = 1; this.saved = 0; this.score = 0; this.streak = 0; this.newBest = false;
    this.maxLives = 3; this.lives = 3;
    for (const id of UP_IDS) this.ups[id] = 0;
    this.startLevel(); this.state = 'play';
  }

  private startLevel() {
    this.dist = 0; this.nextSpawn = 250; this.invuln = 0; this.brood = 0; this.hist = [];
    this.tucked = 0; this.tuckCd = 0; this.lastFullRut = -1e9; this.tutStep = 0;
    this.guardLeft = this.ups.guard; this.obs = [];
    if (this.inTutorial) return;
    // every level opens with a nest slightly off the turtle's lane, so there is always a brood to protect
    this.add('nest', clampX(this.x + (this.x < W / 2 ? 70 : -70)), -150);
    if (this.level > this.seenLevel) {
      this.seenLevel = this.level;
      const key = ({ 2: 'tutStatic', 3: 'tutRut', 4: 'tutFox' } as Record<number, string>)[this.level];
      if (key) this.say(key);
      this.emit('save');
    }
  }

  nextLevel(up?: UpId) {
    if (this.state !== 'win' || this.timer > 0) return;
    if (up) {
      this.ups[up]++;
      if (up === 'heart') this.maxLives++;
    }
    if (this.lives < this.maxLives) this.lives++;
    this.level++; this.startLevel(); this.state = 'play';
  }

  tuck() {
    if (this.state !== 'play' || this.tucked > 0 || this.tuckCd > 0) return;
    this.tucked = this.tuckTime; this.tuckCd = this.tuckCooldown;
    this.emit('tuck');
  }

  steer(dx: number) { if (this.state === 'play') this.tx = clampX(this.tx + dx); }

  private emit(type: string, x = this.x, y = this.ty, n?: number) { this.events.push({ type, x, y, n }); }
  private say(key: string) { this.events.push({ type: 'say', x: this.x, y: this.ty, key }); }

  private add(kind: Kind, x: number, y: number, extra: Partial<Ob> = {}) {
    const o: Ob = {
      id: this.nextId++, kind, x, y, vx: 0, vy: 0, r: 14, w: 0, wait: 0, near: Infinity,
      pickup: kind === 'shell' || kind === 'nest', mover: kind === 'crab' || kind === 'bird' || kind === 'fox',
      bounce: false, chase: false, fed: false, blocked: false, passed: false, dead: false, ...extra,
    };
    this.obs.push(o);
    return o;
  }

  private trail(x0: number, side: number) {
    for (let i = 0; i < 4; i++) this.add('shell', Math.max(25, Math.min(W - 25, x0 + side * i * 24)), -40 - i * 45, { r: 16 });
  }

  private crab(x: number, side: number) {
    this.add('crab', x, -40, { vx: side * (40 + Math.random() * 50), bounce: true });
  }

  // the first level introduces one rule at a time instead of throwing random obstacles
  private runTutorial() {
    const away = this.x < W / 2 ? 1 : -1;
    const steps: [number, string, () => void][] = [
      [40, 'tutSteer', () => {}],
      // in the turtle's own lane: a missed nest would leave nothing to protect when the crab arrives
      [300, 'tutNest', () => this.add('nest', this.x, -40, { r: 18 })],
      [1000, 'tutDodge', () => this.add('bed', this.x, -40, { r: 20 })],
      [1500, 'tutShells', () => this.trail(clampX(this.x + away * 60), away)],
      [2000, 'tutCrab', () => this.crab(away > 0 ? 30 : W - 30, away)],
      [TUTORIAL_END, 'tutGo', () => {}],
    ];
    while (this.tutStep < steps.length && this.dist >= steps[this.tutStep][0]) {
      const [, key, act] = steps[this.tutStep++];
      act(); this.say(key);
    }
  }

  private spawn() {
    const kinds: (Kind | 'trail')[] = ['bed', 'bed', 'crab', 'crab', 'crab', 'bird', 'bird', 'shell', 'trail', 'nest', 'nest', 'nest'];
    if (this.level >= 2) kinds.push('cat', 'castle');
    if (this.level >= 3) kinds.push('rut');
    if (this.level >= 4) kinds.push('fox');
    const kind = kinds[Math.floor(Math.random() * kinds.length)], side = Math.random() < 0.5 ? -1 : 1;
    const rx = 25 + Math.random() * (W - 50);
    if (kind === 'shell') this.add('shell', rx, -40, { r: 16 });
    else if (kind === 'nest') this.add('nest', rx, -40, { r: 18 });
    else if (kind === 'trail') this.trail(rx, side);
    else if (kind === 'crab') this.crab(rx, side);
    // the bird waits off-screen while a warning shows which side it will dive from
    else if (kind === 'bird') this.add('bird', side < 0 ? W + 20 : -20, -40, { vx: side * 110, vy: 60, wait: 0.7 + 0.4 * this.ups.scout });
    else if (kind === 'fox') this.add('fox', rx, -40, { chase: true, vy: 20 });
    else if (kind === 'rut') {
      // a rut across the whole beach cannot be dodged, only slid over inside the shell
      const full = Math.random() < 0.4 && this.dist - this.lastFullRut > this.speed * 5;
      if (full) {
        this.lastFullRut = this.dist;
        // the only way past is the shell, so it must be recharged by the time the rut arrives
        this.tuckCd = Math.min(this.tuckCd, Math.max(0, (this.ty + 40) / this.speed - 0.6));
      }
      this.add('rut', full ? W / 2 : 75 + Math.random() * (W - 150), -40, { w: full ? W + 40 : 150 });
    } else {
      // half of the static obstacles land in the turtle's lane, so standing still or hugging an edge does not win
      const lane = Math.random() < 0.5 ? Math.max(25, Math.min(W - 25, this.x + (Math.random() - 0.5) * 30)) : rx;
      this.add(kind, lane, -40, { r: kind === 'bed' ? 20 : 16 });
    }
  }

  private onHit() {
    this.streak = 0; this.invuln = 1.5;
    // nobody should lose the run while still being taught the rules
    if (this.inTutorial) return this.emit('hit');
    this.lives--;
    if (this.lives > 0) return this.emit('hit');
    this.emit('death');
    this.state = 'over'; this.timer = 0.8;
    this.newBest = this.score > this.best && this.score > 0;
    this.best = Math.max(this.best, this.score);
    this.emit('save');
  }

  update(dt: number) {
    this.t += dt;
    if (this.timer > 0) this.timer -= dt;
    if (this.state !== 'play') return;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.tucked > 0) this.tucked -= dt; else if (this.tuckCd > 0) this.tuckCd -= dt;

    this.tx = clampX(this.tx + this.held * 320 * dt);
    this.x += Math.max(-500 * dt, Math.min(500 * dt, this.tx - this.x));
    this.tilt += (Math.max(-0.35, Math.min(0.35, (this.tx - this.x) / 40)) - this.tilt) * Math.min(1, dt * 12);
    const d = this.speed * dt, { x, ty } = this;
    this.dist += d;

    // hatchlings walk in the leader's footprints: each one replays the leader's x from a little further back
    this.hist.push({ d: this.dist, x });
    while (this.hist.length > 2 && this.hist[1].d < this.dist - (MAX_BROOD + 1) * SPACING) this.hist.shift();
    for (let i = 0; i < MAX_BROOD; i++) {
      let j = this.hist.length - 1;
      while (j > 0 && this.hist[j].d > this.dist - (i + 1) * SPACING) j--;
      this.fol[i] = { x: this.hist[j].x, y: ty + (i + 1) * SPACING };
    }

    const magnet = this.ups.magnet ? 50 + 35 * this.ups.magnet : 0;
    for (const o of this.obs) {
      if (o.wait > 0) { o.wait -= dt; continue; }
      if (o.chase) o.vx = Math.sign((this.brood ? this.fol[this.brood - 1].x : x) - o.x) * 55;
      o.y += d + o.vy * dt; o.x += o.vx * dt;
      if (o.bounce && (o.x < 20 || o.x > W - 20)) { o.vx = -o.vx; o.x = clampX(o.x); }
      const gapTo = Math.hypot(o.x - x, o.y - ty);
      if (o.kind === 'shell' && gapTo < magnet) { o.x += (x - o.x) * Math.min(1, dt * 6); o.y += (ty - o.y) * Math.min(1, dt * 6); }
      const hit = o.w
        ? Math.abs(o.x - x) < o.w / 2 + TURTLE_R - 4 && Math.abs(o.y - ty) < 12
        : gapTo < o.r + TURTLE_R;
      if (o.pickup) {
        if (!hit) continue;
        o.dead = true;
        if (o.kind === 'nest') {
          const room = MAX_BROOD - this.brood, got = Math.min(room, 1 + this.ups.twins);
          this.brood += got;
          if (!got) this.score += 3;
          this.emit(got ? 'hatch' : 'hatchFull', o.x, o.y, got);
        } else {
          this.streak++;
          const n = this.mult + this.ups.pearl;
          this.score += n;
          this.emit('shell', o.x, o.y, n);
        }
      } else if (hit) {
        if (this.tucked > 0) {
          if (!o.blocked) { o.blocked = true; this.score += 2; this.emit('block'); }
        } else if (this.invuln <= 0) this.onHit();
      } else if (!o.w && !o.passed && !o.blocked) {
        o.near = Math.min(o.near, gapTo);
        if (o.y > ty + o.r + TURTLE_R) {
          o.passed = true;
          if (this.invuln <= 0 && o.near < o.r + TURTLE_R + NEAR_MARGIN) { this.score++; this.emit('near'); }
        }
      }
      // static obstacles were already dodged by the leader's path; only things that move can cut the tail
      if (o.mover && !o.fed && this.tucked <= 0) for (let i = 0; i < this.brood; i++) {
        const f = this.fol[i];
        if (Math.hypot(o.x - f.x, o.y - f.y) >= o.r + 7) continue;
        o.fed = true;
        if (this.guardLeft > 0) { this.guardLeft--; this.emit('guard', f.x, f.y); }
        else { this.brood--; this.emit('lost', f.x, f.y); }
        if (o.chase) { o.chase = false; o.vx = (o.x < W / 2 ? -1 : 1) * 220; }
        break;
      }
    }
    this.obs = this.obs.filter(o => !o.dead && o.y < this.H + 50);
    if (this.state !== 'play') return;

    if (this.inTutorial) this.runTutorial();
    const scripted = this.inTutorial && this.dist < TUTORIAL_END;
    if (!scripted && this.dist >= this.nextSpawn && this.len - this.dist > this.H) {
      this.spawn(); this.nextSpawn = this.dist + this.gap * (0.6 + Math.random() * 0.8);
    }
    if (this.dist >= this.len) {
      this.delivered = this.brood; this.saved += 1 + this.brood;
      const gain = 10 + 5 * this.brood;
      this.score += gain; this.state = 'win'; this.timer = 0.8;
      this.tutorial = false;
      const open = UP_IDS.filter(id => this.ups[id] < UP_MAX[id]);
      this.choices = open.sort(() => Math.random() - 0.5).slice(0, 3);
      this.emit('win', x, ty, gain); this.emit('save');
    }
  }
}
