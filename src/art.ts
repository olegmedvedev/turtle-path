// Comic-book look: flat bright fills, one thick ink outline on everything, drawn in code so it is crisp on any screen.
import { Container, Graphics, Text } from 'pixi.js';
import type { Kind, UpId } from './world.ts';

export const INK = 0x1b1b1b;
const OUT = { width: 2.5, color: INK };
const FONT = '"Arial Black", "Segoe UI Black", Impact, "Roboto Black", system-ui, sans-serif';

export function label(text: string, size: number, fill = 0xffffff, wrap = 0) {
  const tx = new Text({
    text,
    style: {
      fontFamily: FONT, fontSize: size, fontWeight: '900', fill, align: 'center',
      stroke: { color: INK, width: Math.max(3, size / 5), join: 'round' },
      wordWrap: wrap > 0, wordWrapWidth: wrap, lineHeight: size * 1.25,
    },
  });
  tx.anchor.set(0.5);
  return tx;
}

export function plain(text: string, size: number, wrap = 0, align: 'center' | 'left' = 'center') {
  const tx = new Text({
    text,
    style: { fontFamily: 'system-ui, "Segoe UI", Roboto, sans-serif', fontSize: size, fontWeight: '700', fill: INK, align, wordWrap: wrap > 0, wordWrapWidth: wrap, lineHeight: size * 1.3 },
  });
  tx.anchor.set(align === 'center' ? 0.5 : 0, 0.5);
  return tx;
}

export class Turtle {
  c = new Container();
  private limbs: { g: Graphics; sx: number; front: boolean }[] = [];
  private head = new Graphics();

  constructor(scale: number) {
    for (const front of [true, false]) for (const sx of [-1, 1]) {
      const g = new Graphics().ellipse(front ? 7 : 5, 0, front ? 8 : 6, front ? 3.8 : 3.2).fill(0x8fd16a).stroke(OUT);
      g.position.set(sx * (front ? 9 : 8), front ? -7 : 9); g.scale.x = sx;
      this.limbs.push({ g, sx, front }); this.c.addChild(g);
    }
    this.head.circle(0, -16, 6.5).fill(0x8fd16a).stroke(OUT)
      .circle(-2.6, -18, 2.3).circle(2.6, -18, 2.3).fill(0xffffff).stroke({ width: 1, color: INK })
      .circle(-2.6, -18.6, 1).circle(2.6, -18.6, 1).fill(INK);
    const shell = new Graphics().ellipse(0, 0, 12, 15).fill(0x3f9a45).stroke(OUT)
      .poly([0, -8, 6, -3, 6, 4, 0, 9, -6, 4, -6, -3]).fill(0x67c05a).stroke({ width: 1.5, color: INK })
      .ellipse(-5, -8, 3, 2).fill({ color: 0xffffff, alpha: 0.55 });
    this.c.addChild(this.head, shell);
    this.c.scale.set(scale);
  }

  pose(swing: number, hidden: boolean) {
    this.head.visible = !hidden;
    for (const { g, sx, front } of this.limbs) {
      g.visible = !hidden;
      // a mirrored limb needs the opposite angle to swing symmetrically
      g.rotation = sx * (front ? -0.4 + swing : 0.7 - swing * 0.6);
    }
  }
}

function crab() {
  const g = new Graphics();
  for (const sx of [-1, 1]) {
    for (const dy of [-3, 3, 8]) g.moveTo(sx * 9, dy).lineTo(sx * 17, dy + 4).stroke(OUT);
    g.circle(sx * 14, -11, 5).fill(0xff5a4d).stroke(OUT);
    g.moveTo(sx * 5, -8).lineTo(sx * 6, -15).stroke(OUT).circle(sx * 6, -16, 2.6).fill(0xffffff).stroke({ width: 1.5, color: INK });
  }
  return g.ellipse(0, 0, 13, 10).fill(0xff5a4d).stroke(OUT).ellipse(-4, -4, 4, 2.5).fill({ color: 0xffffff, alpha: 0.5 });
}

function bed() {
  const g = new Graphics().roundRect(-9, 6, 18, 26, 4).fill(0x4fc3f7).stroke(OUT);
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
    g.moveTo(0, 0).arc(0, 0, 21, a0, a1).closePath().fill(i % 2 ? 0xffffff : 0xff4d4d);
  }
  return g.circle(0, 0, 21).stroke(OUT).circle(0, 0, 3).fill(INK);
}

function bird() {
  return new Graphics()
    .poly([-4, 0, -24, -8, -20, 6]).fill(0xffffff).stroke(OUT)
    .poly([4, 0, 24, -8, 20, 6]).fill(0xffffff).stroke(OUT)
    .ellipse(0, 0, 8, 12).fill(0xf2f2f2).stroke(OUT)
    .poly([-3, 11, 3, 11, 0, 19]).fill(0xffa726).stroke(OUT)
    .circle(-3, 7, 1.3).circle(3, 7, 1.3).fill(INK);
}

function shell() {
  const g = new Graphics().poly([0, 12, -12, -2, -9, -9, -3, -12, 3, -12, 9, -9, 12, -2]).fill(0xffc1e3).stroke(OUT);
  for (const dx of [-6, 0, 6]) g.moveTo(0, 10).lineTo(dx * 1.3, -9).stroke({ width: 1.5, color: INK });
  return g;
}

function nest() {
  return new Graphics().ellipse(0, 0, 20, 14).fill(0xd9a95b).stroke(OUT).ellipse(0, 0, 13, 8).fill(0x9c6b2f)
    .ellipse(-6, 0, 4.5, 6).fill(0xfffdf5).stroke({ width: 1.5, color: INK })
    .ellipse(6, 0, 4.5, 6).fill(0xfffdf5).stroke({ width: 1.5, color: INK })
    .ellipse(0, -2, 4.5, 6).fill(0xfffdf5).stroke({ width: 1.5, color: INK });
}

function cat() {
  return new Graphics()
    .moveTo(10, 6).quadraticCurveTo(24, 10, 18, -6).stroke({ width: 5, color: INK }).moveTo(10, 6).quadraticCurveTo(24, 10, 18, -6).stroke({ width: 2.5, color: 0xffa040 })
    .ellipse(0, 4, 14, 11).fill(0xffa040).stroke(OUT)
    .poly([-13, -10, -10, -19, -5, -12]).fill(0xffa040).stroke(OUT).poly([-1, -12, 4, -19, 7, -10]).fill(0xffa040).stroke(OUT)
    .circle(-3, -7, 8).fill(0xffa040).stroke(OUT)
    .moveTo(-7, -7).lineTo(-4, -6).moveTo(-1, -6).lineTo(2, -7).stroke({ width: 1.5, color: INK });
}

function castle() {
  const g = new Graphics();
  for (const dx of [-12, 0, 12]) {
    const h = dx ? 18 : 26;
    g.rect(dx - 6, 12 - h, 12, h).fill(0xf5cf7a).stroke(OUT).rect(dx - 6, 8 - h, 4, 4).rect(dx + 2, 8 - h, 4, 4).fill(0xf5cf7a).stroke(OUT);
  }
  return g.moveTo(0, -18).lineTo(0, -28).stroke(OUT).poly([0, -28, 9, -25, 0, -22]).fill(0xff4d4d).stroke({ width: 1.5, color: INK });
}

function fox() {
  return new Graphics()
    .poly([0, 4, -8, 22, 8, 22]).fill(0xffffff).stroke(OUT)
    .ellipse(0, 4, 10, 13).fill(0xff7a2e).stroke(OUT)
    .poly([-10, -8, -8, -20, -2, -11]).fill(0xff7a2e).stroke(OUT).poly([2, -11, 8, -20, 10, -8]).fill(0xff7a2e).stroke(OUT)
    .poly([-10, -10, 10, -10, 0, 6]).fill(0xff7a2e).stroke(OUT)
    .circle(-4, -6, 1.6).circle(4, -6, 1.6).fill(INK).circle(0, 4, 2.2).fill(INK);
}

function rut(w: number) {
  const g = new Graphics();
  for (const dy of [-6, 6]) for (let x0 = -w / 2; x0 < w / 2; x0 += 16) g.roundRect(x0, dy - 3, 10, 6, 2).fill(0x8a5a22).stroke({ width: 1.5, color: INK });
  return g;
}

export function sprite(kind: Kind, w: number) {
  switch (kind) {
    case 'crab': return crab();
    case 'bed': return bed();
    case 'bird': return bird();
    case 'shell': return shell();
    case 'nest': return nest();
    case 'cat': return cat();
    case 'castle': return castle();
    case 'fox': return fox();
    case 'rut': return rut(w);
  }
}

// jagged star with a shouted word, the classic comic impact
export function burst(word: string, color: number, size = 34) {
  const c = new Container(), tx = label(word, size * 0.5, 0xffffff);
  c.addChild(new Graphics().star(0, 0, 11, size, size * 0.68).fill(color).stroke({ width: 3, color: INK }), tx);
  c.rotation = -0.15;
  return c;
}

export function warning() {
  const c = new Container();
  c.addChild(new Graphics().star(0, 0, 9, 17, 11).fill(0xffe14d).stroke(OUT), label('!', 20, 0xff3b30));
  return c;
}

export function heart(full: boolean) {
  return new Graphics().moveTo(0, 6).bezierCurveTo(-14, -4, -6, -12, 0, -5).bezierCurveTo(6, -12, 14, -4, 0, 6).closePath()
    .fill(full ? 0xff3b5c : 0x555555).stroke({ width: 2, color: INK });
}

// white panel with an ink border and a hard offset shadow, like a comic frame
export function panel(w: number, h: number, fill = 0xffffff) {
  return new Graphics().roundRect(-w / 2 + 5, -h / 2 + 5, w, h, 10).fill(INK)
    .roundRect(-w / 2, -h / 2, w, h, 10).fill(fill).stroke({ width: 3, color: INK });
}

// narration box with the turtle's face: sits at the top, away from the lane the player is watching
export function caption(text: string) {
  const c = new Container(), tx = plain(text, 14, 196, 'left'), w = 264, h = Math.max(54, tx.height + 20);
  const face = new Turtle(0.95);
  face.pose(0, false); face.c.position.set(-w / 2 + 26, 6);
  tx.position.set(-w / 2 + 52, 0);
  c.addChild(panel(w, h, 0xfff6c9), face.c, tx);
  c.pivot.y = -h / 2;
  return c;
}

export function shellButton() {
  const c = new Container(), tu = new Turtle(1);
  tu.pose(0, true);
  c.addChild(new Graphics().circle(3, 3, 27).fill(INK).circle(0, 0, 27).fill(0x4fc3f7).stroke({ width: 3, color: INK }), tu.c);
  return c;
}

export function sign() {
  const c = new Container(), tx = label('LARA BEACH', 11);
  tx.position.set(0, -26);
  c.addChild(new Graphics().rect(-3, -12, 6, 40).fill(0x8a5a22).stroke(OUT).roundRect(-46, -40, 92, 28, 4).fill(0xc98a45).stroke(OUT), tx);
  return c;
}

export function rocks() {
  return new Graphics().poly([-45, 0, -30, -38, 7, -50, 37, -22, 45, 0]).fill(0x8d8a82).stroke(OUT)
    .poly([-30, -38, 7, -50, 0, -30]).fill(0xb3b0a8)
    .ellipse(-75, -4, 14, 9).fill(0x8d8a82).stroke(OUT).ellipse(67, -5, 11, 8).fill(0x8d8a82).stroke(OUT);
}

export function icon(kind: 'pause' | 'play' | 'sound' | 'mute' | 'help') {
  const g = new Graphics().circle(0, 0, 17).fill(0xffe14d).stroke(OUT);
  if (kind === 'help') return g.moveTo(-4, -5).quadraticCurveTo(-4, -10, 0, -10).quadraticCurveTo(5, -10, 5, -5).quadraticCurveTo(5, -2, 0, 1).lineTo(0, 3).stroke({ width: 3, color: INK }).circle(0, 8, 2).fill(INK);
  if (kind === 'pause') g.rect(-7, -7, 5, 14).rect(2, -7, 5, 14).fill(INK);
  else if (kind === 'play') g.poly([-5, -8, 8, 0, -5, 8]).fill(INK);
  else {
    g.poly([-9, -3, -4, -3, 2, -8, 2, 8, -4, 3, -9, 3]).fill(INK);
    if (kind === 'sound') g.moveTo(5, -5).quadraticCurveTo(10, 0, 5, 5).stroke({ width: 2, color: INK });
    else g.moveTo(5, -4).lineTo(11, 4).moveTo(11, -4).lineTo(5, 4).stroke({ width: 2, color: INK });
  }
  return g;
}

const UP_COLOR: Record<UpId, number> = {
  heart: 0xff8fa3, magnet: 0xcfd8dc, quick: 0xffe14d, long: 0x9be7ff,
  twins: 0xb9f6a5, pride: 0xe1d5ff, guard: 0xffd08a, dare: 0xffb199,
};
// every upgrade gets its own symbol, so two cards never look alike
export function upIcon(id: UpId) {
  const c = new Container(), g = new Graphics();
  c.addChild(new Graphics().circle(0, 0, 22).fill(UP_COLOR[id]).stroke(OUT));
  if (id === 'heart') { const h = heart(true); h.scale.set(1.3); c.addChild(h); }
  else if (id === 'twins') { const n = nest(); n.scale.set(0.8); c.addChild(n); }
  else if (id === 'long') { const tu = new Turtle(0.9); tu.pose(0, true); c.addChild(tu.c); }
  else if (id === 'magnet') {
    g.moveTo(-9, 10).lineTo(-9, -2).arc(0, -2, 9, Math.PI, 0).lineTo(9, 10).stroke({ width: 9, color: INK })
      .moveTo(-9, 10).lineTo(-9, -2).arc(0, -2, 9, Math.PI, 0).lineTo(9, 10).stroke({ width: 5, color: 0xff4d4d })
      .rect(-12, 6, 6, 5).rect(6, 6, 6, 5).fill(0xffffff).stroke({ width: 1.5, color: INK });
  } else if (id === 'quick') {
    g.circle(0, 0, 13).fill(0xffffff).stroke(OUT).moveTo(0, 0).lineTo(0, -8).moveTo(0, 0).lineTo(6, 3).stroke({ width: 2.5, color: INK });
  } else if (id === 'pride') g.star(0, 0, 5, 14, 6.5).fill(0xffe14d).stroke(OUT);
  else if (id === 'guard') {
    g.poly([0, -14, 12, -9, 10, 5, 0, 14, -10, 5, -12, -9]).fill(0x4fc3f7).stroke(OUT).poly([0, -14, 0, 14, -10, 5, -12, -9]).fill({ color: 0xffffff, alpha: 0.35 });
  } else g.poly([3, -15, -8, 2, -1, 2, -4, 15, 9, -3, 1, -3]).fill(0xffe14d).stroke(OUT);
  c.addChild(g);
  return c;
}

// small counter for the brood: how many follow now and how many are needed for the heart
export function badge() {
  const c = new Container(), tu = new Turtle(0.55);
  tu.pose(0, false); tu.c.position.set(-18, 2);
  c.addChild(panel(72, 34), tu.c);
  return c;
}
