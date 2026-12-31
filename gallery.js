'use strict';
const choices = Array.from(document.querySelectorAll('.choice'));
const stage = document.querySelector('#big-art');
const caption = document.querySelector('.caption');
const zoom = document.querySelector('#zoom');
const enlarged = zoom.querySelector('.expanded');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;

function showDesign(index) {
  current = (index + choices.length) % choices.length;
  const design = choices[current];
  const name = design.querySelector('strong').textContent;
  choices.forEach(c => c.removeAttribute('aria-current'));
  design.setAttribute('aria-current','true');
  for (const panel of [stage, enlarged]) {
    panel.classList.remove('photo','ink','reverse');
    panel.classList.add(design.dataset.style);
    const img = panel.querySelector('img');
    img.src = design.href;
    img.alt = design.dataset.alt;
  }
  stage.href = design.href;
  stage.setAttribute('aria-label', 'Enlarge ' + name);
  caption.querySelector('h2').textContent = name;
  caption.querySelector('p').textContent = design.dataset.description;
  zoom.querySelector('strong').textContent = name;
  zoom.querySelector('.zoom-tools span').textContent = (current + 1) + ' / ' + choices.length;
}
choices.forEach((choice, index) => choice.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  showDesign(index);
  if (stage.getBoundingClientRect().top < -30) {
    if (e.detail === 0) stage.focus({preventScroll:true});
    stage.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth', block:'start'});
  }
}));
stage.addEventListener('click', e => {
  if (!zoom.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  zoom.showModal();
});
zoom.querySelector('.zoom-bar button').addEventListener('click', () => zoom.close());
zoom.addEventListener('click', e => {
  if (e.target === zoom) zoom.close();
  const button = e.target.closest('[data-step]');
  if (button) showDesign(current + Number(button.dataset.step));
});
zoom.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    showDesign(current + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
showDesign(0);
