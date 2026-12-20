const region = document.querySelector('.explore');
let origin;
region.addEventListener('pointerdown', e => {
  if(e.pointerType !== 'mouse' || e.button !== 0) return;
  region.setPointerCapture(e.pointerId);
  origin = region.scrollLeft + e.clientX;
  region.classList.add('dragging');
});
region.addEventListener('pointermove', e => {
  if(region.hasPointerCapture(e.pointerId) && region.classList.contains('dragging')) region.scrollLeft = origin - e.clientX;
});
region.addEventListener('lostpointercapture', () => region.classList.remove('dragging'));
