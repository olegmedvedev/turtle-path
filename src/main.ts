import { Application, type FederatedPointerEvent } from 'pixi.js';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics } from '@capacitor/haptics';
import { report } from './errors.ts';
import { World, type UpId } from './world.ts';
import { View } from './view.ts';
import { unlockAudio, suspendAudio, setMuted, isMuted, sfx } from './audio.ts';
import { setLang, getLang, detectLang, LANGS, type Lang } from './i18n.ts';

// Storage is refused in private mode and some sandboxed WebViews. The game is fully playable
// without it (records and settings just do not persist), so only that refusal is tolerated.
const storageDenied = (e: unknown) => e instanceof DOMException && (e.name === 'SecurityError' || e.name === 'QuotaExceededError');
function load(key: string): string | null {
  try { return localStorage.getItem(key); } catch (e) { if (storageDenied(e)) return null; throw e; }
}
function save(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch (e) { if (!storageDenied(e)) throw e; }
}

function haptic(ms: number) {
  if (Capacitor.isNativePlatform()) Haptics.vibrate({ duration: ms }).catch(report);
  else if ('vibrate' in navigator) navigator.vibrate(ms);
}

async function boot() {
  const app = new Application();
  await app.init({ background: '#1b6f8a', resizeTo: window, antialias: true, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 3) });
  document.body.appendChild(app.canvas);

  const world = new World();
  world.best = Number(load('turtleBest')) || 0;
  world.tutorial = load('turtleTutorial') !== 'done';
  world.seenLevel = Number(load('turtleSeen')) || 1;
  for (const key of (load('turtleTips') || '').split(',')) if (key) world.tips[key] = true;
  setMuted(load('turtleMuted') === '1');
  const stored = load('turtleLang');
  setLang(LANGS.includes(stored as Lang) ? stored as Lang : detectLang());

  const togglePause = () => {
    if (world.state === 'play') world.state = 'pause';
    else if (world.state === 'pause') world.resume();
  };
  const view = new View(app, world, {
    upgrade(id: UpId) { if (world.timer <= 0) { sfx.pick(); world.nextLevel(id); } },
    lang(l: Lang) { setLang(l); save('turtleLang', l); view.relabel(); },
    pause: togglePause,
    mute() { setMuted(!isMuted()); save('turtleMuted', isMuted() ? '1' : '0'); },
    save() {
      save('turtleBest', String(world.best));
      save('turtleSeen', String(world.seenLevel));
      save('turtleTips', Object.keys(world.tips).join(','));
      if (!world.tutorial) save('turtleTutorial', 'done');
    },
    haptic,
    tuck() { world.tuck(); },
    tutorial() { unlockAudio(); world.newGame(true); },
    menu() { world.toMenu(); },
  });
  // for the smoke check and console debugging
  Object.assign(window, { app, world, view });

  const action = () => {
    if (world.timer > 0) return;
    if (world.state === 'menu' || world.state === 'over') world.newGame();
    else if (world.state === 'pause') world.resume();
    else if (world.state === 'win' && !world.choices.length) world.nextLevel();
  };

  // the turtle follows the finger's movement, not its position, so the finger never has to cover it
  let drag: { id: number; lastX: number; downX: number; downT: number; armed: boolean } | undefined;
  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('pointerdown', (e: FederatedPointerEvent) => {
    unlockAudio();
    // a second finger while steering is the quickest way to hide
    if (drag) { world.tuck(); return; }
    drag = { id: e.pointerId, lastX: e.global.x, downX: e.global.x, downT: performance.now(), armed: world.state === 'play' };
    action();
  });
  app.stage.on('globalpointermove', (e: FederatedPointerEvent) => {
    if (drag?.id !== e.pointerId) return;
    world.steer(((e.global.x - drag.lastX) / view.k) * 1.3);
    drag.lastX = e.global.x;
  });
  const release = (e: FederatedPointerEvent) => {
    if (drag?.id !== e.pointerId) return;
    // a short touch that did not travel is a tap; anything else was steering
    if (drag.armed && performance.now() - drag.downT < 200 && Math.abs(e.global.x - drag.downX) < 6 * view.k) world.tuck();
    drag = undefined;
  };
  app.stage.on('pointerup', release).on('pointerupoutside', release);
  app.canvas.addEventListener('pointercancel', () => { drag = undefined; });
  window.addEventListener('blur', () => { drag = undefined; });

  const keys = { left: false, right: false };
  window.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') keys.left = true;
    else if (e.key === 'ArrowRight') keys.right = true;
    else if (e.repeat) return;
    else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') { unlockAudio(); if (world.state === 'play') world.tuck(); else action(); }
    else if (e.key === 'Escape' || e.key === 'p') togglePause();
    world.held = Number(keys.right) - Number(keys.left);
  });
  window.addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft') keys.left = false;
    if (e.key === 'ArrowRight') keys.right = false;
    world.held = Number(keys.right) - Number(keys.left);
  });

  // the renderer's own event fires after app.screen has the new size; window 'resize' fires before
  app.renderer.on('resize', () => view.layout());
  // the pixel ratio changes when a window moves between monitors or the browser zooms
  window.addEventListener('resize', () => {
    const res = Math.min(window.devicePixelRatio || 1, 3);
    if (res !== app.renderer.resolution) { app.renderer.resolution = res; app.resize(); }
  });
  document.addEventListener('visibilitychange', () => {
    suspendAudio(document.hidden);
    if (document.hidden && world.state === 'play') world.state = 'pause';
  });
  if (Capacitor.isNativePlatform()) {
    await App.addListener('backButton', () => {
      if (world.state === 'play' || world.state === 'pause') togglePause();
      else if (world.state === 'over') world.toMenu();
      else if (world.state === 'menu') App.exitApp().catch(report);
      // on the upgrade screen Back does nothing: leaving from there would throw the run away
    });
    // visibilitychange is not guaranteed in a WebView when the app is sent to the background
    await App.addListener('pause', () => { suspendAudio(true); if (world.state === 'play') world.state = 'pause'; });
    await App.addListener('resume', () => suspendAudio(false));
  }

  app.ticker.add(ticker => {
    const dt = Math.min(0.05, ticker.deltaMS / 1000);
    // the first lesson plays in slow motion while the turtle is talking, so there is time to read
    if (view.freeze > 0) view.freeze -= dt; else world.update(world.inTutorial && view.talking ? dt * 0.55 : dt);
    for (const ev of world.events.splice(0)) view.handle(ev);
    view.frame(dt);
  });
}

boot().catch(report);
