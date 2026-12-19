import { Application, Circle, Container, Graphics } from 'pixi.js';
import { World, W, MAX_BROOD, FAMILY, UP_MAX, upValue, type Ev, type Ob, type UpId } from './world.ts';
import * as art from './art.ts';
import { sfx, isMuted } from './audio.ts';
import { t, fact, upName, upDesc, getLang, LANGS, LANG_LABEL, type Key, type Lang } from './i18n.ts';

const PHASES = [
  { sand: 0xf8dc9c, sea: 0x3bb3d1, tint: 0xffbe8c, alpha: 0.12, night: false },
  { sand: 0xf6d489, sea: 0x2aa7c9, tint: 0xffffff, alpha: 0, night: false },
  { sand: 0xf2bf7a, sea: 0x2f8fb5, tint: 0xff6428, alpha: 0.2, night: false },
  { sand: 0xf6d489, sea: 0x2aa7c9, tint: 0x0f1950, alpha: 0.4, night: true },
];

export interface Hooks {
  upgrade(id: UpId): void;
  lang(l: Lang): void;
  pause(): void;
  mute(): void;
  save(): void;
  tuck(): void;
  tutorial(): void;
  menu(): void;
  haptic(ms: number): void;
}

interface Part { x: number; y: number; vx: number; vy: number; life: number; max: number; color: number; size: number }
interface Pop { c: Container; life: number; max: number; rise: number }
interface Ent { c: Container; art: Container; warn?: Container }

export class View {
  root = new Container();
  freeze = 0;
  k = 1;
  private scene = new Container();
  private sand = new Graphics(); private dots = new Graphics(); private seaG = new Graphics();
  private sign = art.sign(); private rocks = art.rocks(); private moon = new Graphics();
  private ents = new Container(); private entMap = new Map<number, Ent>();
  private leader = new art.Turtle(1); private babies: art.Turtle[] = [];
  private ring = new Graphics(); private fxG = new Graphics(); private popLayer = new Container();
  private tintG = new Graphics(); private flashG = new Graphics(); private maskG = new Graphics();
  private hud = new Container(); private barFill = new Graphics(); private hearts = new Container();
  private lvlText = art.label('', 15); private scoreText = art.label('', 15);
  private buttons = new Container(); private overlay = new Container();
  private caption?: Container; private captionLife = 0;
  private shellBtn = art.shellButton(); private shellRing = new Graphics(); private shellPop = 0; private wasReady = true;
  private badge = art.badge(); private badgeText = art.plain('', 15); private safeBottom = 0;
  private parts: Part[] = []; private pops: Pop[] = [];
  private trauma = 0; private shakeT = 0; private flash = 0; private squash = 0; private trailT = 0;
  private safeTop = 0; private lastDist = 0;
  private overlayKey = ''; private heartsKey = ''; private buttonsKey = '';
  private reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private app: Application; private w: World; private hooks: Hooks;

  constructor(app: Application, w: World, hooks: Hooks) {
    this.app = app; this.w = w; this.hooks = hooks;
    for (let i = 0; i < MAX_BROOD; i++) this.babies.push(new art.Turtle(0.5));
    this.moon.circle(0, 0, 16).fill(0xfff3b0).stroke({ width: 2.5, color: art.INK }).circle(7, -4, 13).fill(0x5a6aa8);
    const turtles = new Container();
    turtles.addChild(...this.babies.map(b => b.c).reverse(), this.leader.c);
    this.scene.addChild(this.sand, this.dots, this.sign, this.seaG, this.rocks, this.ents, turtles, this.ring, this.fxG, this.popLayer);
    const shellIcon = art.sprite('shell', 0);
    shellIcon.scale.set(0.75);
    this.hud.addChild(new Graphics().roundRect(20, 8, W - 40, 12, 6).fill(0xffffff).stroke({ width: 2.5, color: art.INK }), this.barFill, this.lvlText, this.hearts, shellIcon, this.scoreText, this.buttons);
    this.hud.label = 'hud';
    shellIcon.position.set(232, 46); this.lvlText.position.set(76, 46); this.hearts.position.set(118, 46);
    this.scoreText.anchor.set(0, 0.5); this.scoreText.position.set(246, 46);
    this.shellBtn.eventMode = 'static'; this.shellBtn.hitArea = new Circle(0, 0, 34);
    this.shellBtn.on('pointerdown', e => { e.stopPropagation(); this.hooks.tuck(); });
    this.badgeText.position.set(12, 0); this.badge.addChild(this.badgeText);
    this.root.addChild(this.scene, this.tintG, this.moon, this.flashG, this.shellBtn, this.shellRing, this.badge, this.hud, this.overlay, this.maskG);
    this.root.mask = this.maskG;
    app.stage.addChild(this.root);
    this.layout();
  }

  layout() {
    const sw = this.app.screen.width, sh = this.app.screen.height, cw = Math.min(sw, sh * 0.7);
    this.k = cw / W;
    const H = sh / this.k;
    const safe = document.getElementById('safe');
    const pad = safe ? getComputedStyle(safe) : undefined;
    this.safeTop = pad ? parseFloat(pad.paddingTop) / this.k : 0;
    // the Android gesture bar and the iPhone home indicator sit over the bottom edge
    this.safeBottom = pad ? parseFloat(pad.paddingBottom) / this.k : 0;
    this.root.scale.set(this.k); this.root.x = (sw - cw) / 2;
    this.w.resize(H);
    this.maskG.clear().rect(0, 0, W, H).fill(0xffffff);
    this.sand.clear().rect(-12, -12, W + 24, H + 24).fill(0xffffff);
    // halftone dots: the print texture of old comics, and they make the scrolling readable
    this.dots.clear();
    for (let y = 0; y < H + 48; y += 24) for (let x = (y / 24) % 2 ? 12 : 0; x < W + 12; x += 24) this.dots.circle(x, y, 2.2);
    this.dots.fill({ color: 0xb5822f, alpha: 0.28 });
    this.tintG.clear().rect(0, 0, W, H).fill(0xffffff);
    this.flashG.clear().rect(0, 0, W, H).fill(0xdc281e);
    this.hud.y = this.safeTop; this.moon.position.set(W - 36, this.safeTop + 190);
    this.shellBtn.position.set(W - 40, H - 56 - this.safeBottom); this.badge.position.set(46, H - 50 - this.safeBottom);
    this.overlayKey = '';
  }

  private burstParts(n: number, x: number, y: number, color: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 120;
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5, max: 0.5, color, size: 2 + Math.random() * 3 });
    }
  }

  private pop(c: Container, x: number, y: number, life = 0.8, rise = 30) {
    c.position.set(Math.max(50, Math.min(W - 50, x)), y);
    this.popLayer.addChild(c);
    this.pops.push({ c, life, max: life, rise });
  }
  private popText(key: Key, x: number, y: number, color = 0xffffff, vars: Record<string, number> = {}) { this.pop(art.label(t(key, vars), 16, color), x, y); }

  handle(ev: Ev) {
    const { w } = this, n = ev.n === undefined ? 0 : ev.n;
    switch (ev.type) {
      case 'shell':
        this.burstParts(6, ev.x, ev.y, 0xffd75e); this.pop(art.label('+' + n, 17, 0xffe14d), ev.x, ev.y - 12);
        this.squash = 0.18; sfx.shell(w.streak); break;
      case 'hatch':
        this.burstParts(8, ev.x, ev.y, 0xffffff); this.popText('babyJoin', ev.x, ev.y - 18);
        this.squash = 0.18; sfx.hatch(); break;
      case 'hatchFull': this.popText('babyFull', ev.x, ev.y - 18, 0xffe14d); sfx.hatch(); break;
      case 'hit':
        this.pop(art.burst(t('pow'), 0xff5a4d), ev.x, ev.y - 30, 0.7, 10); this.burstParts(12, ev.x, ev.y, 0xe0503a);
        this.trauma = Math.min(1, this.trauma + 0.45); this.freeze = Math.max(this.freeze, 0.05); this.flash = 0.25;
        sfx.hit(); this.hooks.haptic(80); break;
      case 'death':
        this.pop(art.burst(t('pow'), 0xff5a4d, 46), ev.x, ev.y - 30, 0.9, 10); this.burstParts(30, ev.x, ev.y, 0xe0503a);
        this.trauma = 1; this.freeze = Math.max(this.freeze, 0.12); this.flash = 0.25;
        sfx.death(); this.hooks.haptic(200); break;
      case 'lost':
        this.burstParts(8, ev.x, ev.y, 0x8fd16a); this.popText('babyLost', ev.x, ev.y - 14, 0xffb3a8);
        this.trauma = Math.min(1, this.trauma + 0.3); sfx.lost(); this.hooks.haptic(40); break;
      case 'guard': this.popText('guard', ev.x, ev.y - 14, 0xbfe9ff); sfx.block(); break;
      case 'shield':
        this.burstParts(10, ev.x, ev.y, 0x8fd16a); this.popText('babyShield', ev.x, ev.y - 14, 0xffe14d);
        this.trauma = Math.min(1, this.trauma + 0.45); this.freeze = Math.max(this.freeze, 0.05);
        sfx.lost(); this.hooks.haptic(60); break;
      case 'perfect': this.pop(art.burst(t('perfect'), 0xffb300, 52), ev.x, ev.y - 46, 0.9, 10); this.burstParts(16, ev.x, ev.y, 0xffe14d); sfx.pick(); break;
      case 'combo': this.pop(art.label(t('combo', { n }), 20, 0xffe14d), ev.x, ev.y - 60, 1); sfx.pick(); break;
      case 'comboLost': this.pop(art.label(t('comboLost'), 13, 0xdddddd), ev.x, ev.y - 60); break;
      case 'block': this.pop(art.burst(t('block'), 0x4fc3f7, 40), ev.x, ev.y - 40, 0.7, 10); sfx.block(); break;
      case 'near': this.popText('near', ev.x, ev.y - 36); sfx.near(); break;
      case 'tuck': sfx.tuck(); break;
      case 'win':
        this.burstParts(30, ev.x, ev.y - 20, 0xd6f3fb); this.pop(art.label('+' + n, 20, 0xffe14d), ev.x, ev.y - 44); sfx.win(); break;
      case 'say': if (ev.key) this.say(ev.key as Key); break;
      case 'save': this.hooks.save(); break;
    }
  }

  get talking() { return this.caption !== undefined; }

  private say(key: Key) {
    this.caption?.destroy({ children: true });
    this.caption = art.caption(t(key));
    this.caption.position.set(W / 2, 74);
    this.captionLife = 5.5;
    this.hud.addChild(this.caption);
  }

  private syncEnts(obs: Ob[]) {
    const { w } = this, alive = new Set<number>();
    for (const o of obs) {
      alive.add(o.id);
      let e = this.entMap.get(o.id);
      if (!e) {
        e = { c: new Container(), art: art.sprite(o.kind, o.w) };
        e.c.addChild(e.art);
        if (o.kind === 'bird' || o.kind === 'fox') { e.warn = art.warning(); e.c.addChild(e.warn); }
        this.entMap.set(o.id, e); this.ents.addChild(e.c);
      }
      const waiting = o.wait > 0;
      e.art.visible = !waiting;
      if (e.warn) { e.warn.visible = waiting; e.warn.scale.set(1 + 0.15 * Math.sin(w.t * 14)); }
      // a bird is announced on the side it dives from, a fox above the lane it will run down
      if (waiting) { e.c.position.set(o.kind === 'fox' ? o.x : o.vx > 0 ? 24 : W - 24, this.safeTop + 100); continue; }
      e.c.position.set(o.x, o.y);
      if (o.kind === 'crab') { e.art.rotation = Math.sin(w.t * 12 + o.id) * 0.14; e.art.y = Math.abs(Math.sin(w.t * 12 + o.id)) * -2; }
      else if (o.kind === 'shell') { e.art.y = Math.sin(w.t * 5 + o.id) * 2; e.art.rotation = Math.sin(w.t * 3 + o.id) * 0.15; }
      else if (o.kind === 'bird') e.art.rotation = Math.atan2(o.vy + w.speed, o.vx) - Math.PI / 2;
      else if (o.kind === 'fox') e.art.scale.x = 1 + Math.sin(w.t * 10) * 0.06;
    }
    for (const [id, e] of this.entMap) if (!alive.has(id)) { e.c.destroy({ children: true }); this.entMap.delete(id); }
  }

  private rebuildOverlay() {
    const { w } = this, H = w.H, mid = H / 2, o = this.overlay;
    for (const child of o.removeChildren()) child.destroy({ children: true });
    const at = <T extends Container>(c: T, y: number, x = W / 2) => { c.position.set(x, y); o.addChild(c); return c; };
    const dim = () => o.addChild(new Graphics().rect(0, 0, W, H).fill({ color: art.INK, alpha: 0.5 }));
    const langs = (y: number) => LANGS.forEach((l, i) => {
      const b = at(new Container(), y, W / 2 + (i - 1) * 80);
      b.addChild(art.panel(68, 44, l === getLang() ? 0xffe14d : 0xffffff), art.plain(LANG_LABEL[l], 17));
      b.eventMode = 'static'; b.cursor = 'pointer';
      b.on('pointerdown', e => { e.stopPropagation(); this.hooks.lang(l); });
    });
    if (w.state === 'menu') {
      // a column between the HUD and the turtle, spaced by the real height of each text:
      // titles wrap to two lines in some languages and screens differ in height
      const top = this.safeTop + 74, span = w.ty - 46 - top;
      const build = (size: number) => [
        art.label(t('title'), size, 0xffe14d, 330),
        art.label(t('place') + (w.best ? '\n' + t('best', { n: w.best }) : ''), 15, 0xffffff, 320),
        new Container(),
        art.label(t('tapStart'), 20, 0xffe14d, 320),
      ];
      const heights = (items: Container[]) => items.map((c, i) => i === 2 ? 44 : c.height);
      const total = (items: Container[]) => heights(items).reduce((a, b) => a + b, 0);
      let items = build(36);
      if (total(items) + 40 > span) { for (const c of items) c.destroy(); items = build(27); }
      const hs = heights(items), gap = Math.max(6, (span - total(items)) / (items.length + 1));
      let cursor = top + gap;
      items.forEach((c, i) => {
        const cy = cursor + hs[i] / 2;
        cursor += hs[i] + gap;
        if (i === 2) { c.destroy(); langs(cy); } else at(c, cy);
      });
      items[0].rotation = -0.05;
    } else if (w.state === 'pause') {
      dim(); at(art.label(t('pause'), 36, 0xffe14d), mid - 70); at(art.label(t('tapResume'), 17, 0xffffff, 320), mid - 20);
      langs(mid + 50);
      const b = at(new Container(), mid + 120);
      b.addChild(art.panel(150, 44), art.plain(t('menu'), 17));
      b.eventMode = 'static'; b.cursor = 'pointer';
      b.on('pointerdown', e => e.stopPropagation()).on('pointertap', () => this.hooks.menu());
    } else if (w.state === 'over') {
      dim(); at(art.burst(t('over'), 0xff5a4d, 64), mid - 130);
      at(art.label(t('reached', { n: w.level }), 17, 0xffffff, 320), mid - 40);
      at(art.label(t('savedN', { n: w.saved }), 17, 0xffffff, 320), mid - 8);
      at(art.label(w.newBest ? t('newBest', { n: w.score }) : t('scoreBest', { n: w.score, b: w.best }), 17, w.newBest ? 0xffe14d : 0xffffff, 320), mid + 24);
      at(art.label(t('again'), 20, 0xffe14d, 320), mid + 80);
    } else if (w.state === 'win') {
      dim();
      const top = Math.max(this.safeTop + 96, mid - 262);
      at(art.burst(t('win'), 0x4fc3f7, 54), top);
      at(art.label(w.delivered ? t('delivered', { n: w.delivered }) : t('noneDelivered'), 15, 0xffe14d, 320), top + 60);
      // with full hearts and a big family there is nothing to promise or to hand out
      if (w.healed || !w.perfect) at(art.label(w.healed ? t('heartBack') : t('heartHint', { n: FAMILY }), 13, w.healed ? 0xff8fa3 : 0xffffff, 330), top + 84);
      const card = at(new Container(), top + 136);
      card.addChild(art.panel(324, 64, 0xfff6c9), art.plain(fact(w.saved + w.level), 12.5, 296));
      if (!w.choices.length) at(art.label(t('cont'), 19, 0xffe14d, 320), top + 205);
      else at(art.label(t('chooseUp'), 17), top + 188);
      // the three cards must stay clear of the system gesture bar on short screens
      const first = top + 236, pitch = Math.max(58, Math.min(70, (H - this.safeBottom - 40 - first) / 2));
      w.choices.forEach((id, i) => {
        const b = at(new Container(), first + i * pitch), have = w.ups[id];
        const name = art.plain(upName(id), 16, 0, 'left'), desc = art.plain(upDesc(id, upValue(id, have + 1)), 13, 215, 'left'), ic = art.upIcon(id);
        const owned = art.plain(`${have}/${UP_MAX[id]}`, 12);
        ic.position.set(-130, 0); name.position.set(-100, desc.height > 20 ? -17 : -11); desc.position.set(-100, desc.height > 20 ? 9 : 12); owned.position.set(138, -17);
        b.addChild(art.panel(324, Math.min(62, pitch - 6)), ic, name, desc, owned);
        b.eventMode = 'static'; b.cursor = 'pointer';
        // chosen on release: the finger that was steering when the level ended must not pick a card by landing on it
        b.on('pointerdown', e => e.stopPropagation()).on('pointertap', () => this.hooks.upgrade(id));
      });
    }
  }

  private rebuildButtons() {
    for (const child of this.buttons.removeChildren()) child.destroy({ children: true });
    const add = (kind: Parameters<typeof art.icon>[0], x: number, act: () => void) => {
      const b = art.icon(kind);
      // the drawn circle is 34 px; fingers need about 48
      b.position.set(x, 46); b.eventMode = 'static'; b.cursor = 'pointer'; b.hitArea = new Circle(0, 0, 26);
      b.on('pointerdown', e => { e.stopPropagation(); act(); });
      this.buttons.addChild(b);
    };
    if (this.w.state === 'play' || this.w.state === 'pause') add(this.w.state === 'pause' ? 'play' : 'pause', 26, this.hooks.pause);
    // replaying the lesson only makes sense once it has been seen
    else if (this.w.state === 'menu' && !this.w.tutorial) add('help', 26, this.hooks.tutorial);
    add(isMuted() ? 'mute' : 'sound', W - 26, this.hooks.mute);
  }

  // dt is real time: effects keep settling during a hit-stop freeze
  frame(dt: number) {
    const { w } = this, H = w.H, ph = PHASES[(w.level - 1) % PHASES.length];
    const moved = Math.max(0, w.dist - this.lastDist);
    this.lastDist = w.dist;

    this.trauma = Math.max(0, this.trauma - 1.5 * dt); this.shakeT += dt * 30;
    this.flash = Math.max(0, this.flash - dt); this.squash = Math.max(0, this.squash - dt);
    const sh = this.reduceMotion ? 0 : this.trauma * this.trauma;
    this.scene.position.set(8 * Math.sin(this.shakeT * 1.7) * sh, 6 * Math.sin(this.shakeT * 2.3) * sh);

    this.sand.tint = ph.sand;
    this.dots.y = (w.dist % 48) - 48;
    this.sign.position.set(69, w.ty - 20 + w.dist); this.sign.visible = this.sign.y < H + 60;
    const sea = w.ty - (w.len - w.dist) - 30;
    this.seaG.clear(); this.rocks.visible = sea > 0;
    if (sea > 0) {
      this.seaG.rect(-12, -12, W + 24, sea + 12).fill(ph.sea);
      this.seaG.moveTo(-12, sea);
      for (let x = -12; x <= W + 12; x += 12) this.seaG.lineTo(x, sea + Math.sin(x * 0.08 + w.t * 3) * 4);
      this.seaG.lineTo(W + 12, sea - 14).lineTo(-12, sea - 14).closePath().fill(0xffffff).stroke({ width: 2.5, color: art.INK });
      this.rocks.position.set(255, sea - 60);
    }

    this.syncEnts(w.obs);

    const hidden = w.tucked > 0, playing = w.state === 'play';
    const q = (this.squash / 0.18) ** 2;
    this.leader.c.position.set(w.x, w.ty);
    this.leader.c.rotation = hidden ? w.t * 8 : w.tilt;
    this.leader.c.scale.set(1 + 0.25 * q, 1 - 0.2 * q);
    // steady transparency instead of blinking when the player asked for less motion
    this.leader.c.alpha = w.invuln <= 0 ? 1 : this.reduceMotion ? 0.55 : Math.floor(w.t * 12) % 2 ? 0.3 : 1;
    this.leader.pose(playing ? Math.sin(w.t * 10) * 0.5 : 0, hidden);
    this.babies.forEach((b, i) => {
      const f = w.fol[i];
      b.c.visible = i < w.brood && !!f;
      if (!b.c.visible) return;
      b.c.position.set(f.x, f.y); b.c.rotation = hidden ? w.t * 8 + i : 0;
      b.pose(playing ? Math.sin(w.t * 10 + i * 1.3) * 0.5 : 0, hidden);
    });
    this.ring.clear();
    if (playing && hidden) this.ring.circle(w.x, w.ty, 24).stroke({ width: 4, color: 0x4fc3f7 });

    this.trailT -= dt;
    if (playing && this.trailT <= 0) {
      this.trailT = 0.1;
      this.parts.push({ x: w.x + (Math.random() - 0.5) * 10, y: w.ty + 14, vx: 0, vy: 0, life: 0.5, max: 0.5, color: 0xb08a4a, size: 3 });
    }
    this.fxG.clear();
    for (const p of this.parts) {
      p.x += p.vx * dt; p.y += p.vy * dt + moved; p.life -= dt;
      if (p.life > 0) this.fxG.circle(p.x, p.y, p.size).fill({ color: p.color, alpha: p.life / p.max });
    }
    this.parts = this.parts.filter(p => p.life > 0);
    for (const p of this.pops) {
      p.life -= dt; p.c.y += moved - p.rise * dt;
      const age = p.max - p.life;
      p.c.scale.set(age < 0.12 ? 0.3 + (age / 0.12) * 0.85 : 1.15 - Math.min(0.15, (age - 0.12) * 1.5));
      p.c.alpha = Math.min(1, p.life * 4);
      if (p.life <= 0) p.c.destroy({ children: true });
    }
    this.pops = this.pops.filter(p => p.life > 0);

    if (this.caption) {
      if (playing) this.captionLife -= dt;
      if (this.captionLife <= 0 || w.state === 'menu' || w.state === 'over') { this.caption.destroy({ children: true }); this.caption = undefined; }
      else { this.caption.alpha = Math.min(1, this.captionLife * 3); this.caption.visible = playing; }
    }

    // the shell button doubles as the cooldown gauge, so readiness is visible without looking at the turtle
    const ready = w.tucked <= 0 && w.tuckCd <= 0;
    this.shellBtn.visible = this.shellRing.visible = playing;
    this.shellBtn.alpha = ready ? 1 : 0.45;
    // a clear pop the moment it is ready again, for players with the sound off
    if (ready && !this.wasReady) this.shellPop = 0.3;
    this.wasReady = ready; this.shellPop = Math.max(0, this.shellPop - dt);
    this.shellBtn.scale.set(1 + this.shellPop * 1.5 + (ready && !this.reduceMotion ? 0.05 * Math.sin(w.t * 6) : 0));
    this.badge.visible = playing;
    this.badgeText.text = w.brood >= FAMILY ? `${w.brood}` : `${w.brood}/${FAMILY}`;
    this.badgeText.style.fill = w.brood >= FAMILY ? 0x2e9e3f : art.INK;
    this.shellRing.clear();
    if (!ready && w.tucked <= 0) {
      const { x: bx, y: by } = this.shellBtn, a0 = -Math.PI / 2;
      this.shellRing.moveTo(bx, by - 31).arc(bx, by, 31, a0, a0 + Math.PI * 2 * (1 - w.tuckCd / w.tuckCooldown)).stroke({ width: 5, color: 0xffe14d });
    }

    this.tintG.tint = ph.tint; this.tintG.alpha = ph.alpha;
    this.moon.visible = ph.night;
    this.flashG.alpha = this.reduceMotion ? 0 : this.flash * 1.2;

    this.barFill.clear().roundRect(22, 10, Math.max(8, (W - 44) * Math.min(1, w.dist / w.len)), 8, 4).fill(0x4fc3f7);
    this.lvlText.text = t('lvl', { n: w.level });
    this.scoreText.text = w.score + (w.mult > 1 ? ' ×' + w.mult : '');
    const hk = `${w.lives}/${w.maxLives}`;
    if (hk !== this.heartsKey) {
      this.heartsKey = hk;
      for (const child of this.hearts.removeChildren()) child.destroy();
      for (let i = 0; i < w.maxLives; i++) { const h = art.heart(i < w.lives); h.x = i * 21; this.hearts.addChild(h); }
    }
    const bk = `${w.state}|${isMuted()}|${w.tutorial}`;
    if (bk !== this.buttonsKey) { this.buttonsKey = bk; this.rebuildButtons(); }
    const ok = `${w.state}|${getLang()}|${w.choices.join()}|${w.level}`;
    if (ok !== this.overlayKey) { this.overlayKey = ok; this.rebuildOverlay(); }
  }

  // text baked into sprites has to be rebuilt when the language changes
  relabel() { this.overlayKey = ''; }
}
