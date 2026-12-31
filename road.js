'use strict';
const toggle = document.querySelector('.hamburger');
const menu = document.getElementById('site-menu');
function closeMenu() { toggle.setAttribute('aria-expanded','false'); }
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
document.addEventListener('click', e => { if (!toggle.contains(e.target)) closeMenu(); });
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && !toggle.contains(e.target)) closeMenu();
});
