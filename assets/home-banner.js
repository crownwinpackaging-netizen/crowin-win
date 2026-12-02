const banner = document.querySelector('.home-banner');
const packagingSlide = banner.querySelector('#hero');
const parisSlide = banner.querySelector('#home-banner-paris');
const controls = banner.querySelector('.home-banner-controls');

function switchSlide() {
  const showParis = parisSlide.inert;
  packagingSlide.inert = showParis;
  parisSlide.inert = !showParis;
}

for (const arrow of controls.querySelectorAll('button')) {
  // With two slides, both directions wrap to the other slide.
  arrow.addEventListener('click', switchSlide);
}

controls.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    switchSlide();
  }
});

controls.hidden = false;
