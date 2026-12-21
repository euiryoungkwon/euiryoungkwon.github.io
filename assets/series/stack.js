const pile = document.querySelector('.pile');
const photos = document.getElementById('photos');
const house = document.querySelector('.house');
const studioImages = [...photos.querySelectorAll('img')];
const tiles = [...house.querySelectorAll('img')];
const collages = tiles.map(tile => tile.cloneNode(false));
const fold = photos.querySelector('.fold');
photos.addEventListener('click', e => {
  if (e.target === photos || e.target.closest('.fold')) photos.close();
});
pile.addEventListener('click', () => openPhotos(false));
house.addEventListener('click', event => {
  if (!event.defaultPrevented) openPhotos(true);
});

function openPhotos(isHouse) {
  photos.replaceChildren(...(isHouse ? collages : studioImages), fold);
  photos.classList.toggle('collages', isHouse);
  photos.setAttribute('aria-label', isHouse ? 'Collage photographs' : 'Studio photographs');
  photos.showModal();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  photos.querySelectorAll('img').forEach((image, i) => {
    const p = (isHouse ? tiles[i] : pile).getBoundingClientRect();
    const r = image.getBoundingClientRect();
    const x = p.left + p.width/2 - r.left - r.width/2;
    const y = p.top + p.height/2 - r.top - r.height/2;
    image.animate([
      { transform: 'translate('+x+'px,'+y+'px) rotate('+(isHouse ? 0 : -6)+'deg) scale('+p.height/r.height+')' },
      { transform: 'none' }
    ], { duration: 360, delay: i*18, fill: 'backwards', easing: 'cubic-bezier(.2,.75,.25,1)' });
  });
}
