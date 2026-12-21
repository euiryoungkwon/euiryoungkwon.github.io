const page = document.documentElement;
let start;
let dragged = false;

document.addEventListener('dragstart', event => event.preventDefault());
document.addEventListener('pointerdown', event => {
  if (event.target.closest(".pile, #photos")) return;
  if (!event.isPrimary || event.button !== 0) return;
  dragged = false;
  if (event.pointerType === 'touch') return;
  start = { id: event.pointerId, x: event.clientX, y: event.clientY,
    left: window.scrollX, top: window.scrollY };
});

document.addEventListener('pointermove', event => {
  if (start?.id !== event.pointerId) return;
  if (!(event.buttons & 1)) return stop();
  const dx = start.x - event.clientX;
  const dy = start.y - event.clientY;
  if (!dragged) {
    if (Math.hypot(dx, dy) < 4) return;
    dragged = true;
    page.setPointerCapture(event.pointerId);
    page.classList.add('panning');
  }
  window.scrollTo(start.left + dx, start.top + dy);
});

function stop() {
  start = undefined;
  page.classList.remove('panning');
}
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  document.addEventListener(name, event => {
    if (event.pointerId === start?.id) stop();
  });
}
window.addEventListener('blur', stop);
document.addEventListener('click', event => {
  if (dragged && event.detail > 0) event.preventDefault();
}, true);
