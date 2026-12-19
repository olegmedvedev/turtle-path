// Any unexpected failure is shown on screen: on a phone there is no console to look at.
export function report(err: unknown) {
  console.error(err);
  let box = document.getElementById('error');
  if (!box) {
    box = document.createElement('div');
    box.id = 'error';
    box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;padding:12px;background:#b00020;color:#fff;font:14px system-ui;z-index:10;white-space:pre-wrap';
    document.body.appendChild(box);
  }
  box.textContent = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
}

window.addEventListener('error', e => report(e.error instanceof Error ? e.error : e.message));
window.addEventListener('unhandledrejection', e => report(e.reason));
