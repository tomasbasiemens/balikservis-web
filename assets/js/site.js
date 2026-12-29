const root = document.documentElement;
root.classList.add('js');

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* Headings: wrap each word so it can slide in on its own */
$$('[data-split]').forEach((el) => {
  const words = el.textContent.trim().split(' ');
  el.textContent = '';
  words.forEach((word, i) => {
    const outer = document.createElement('span');
    const inner = document.createElement('span');
    outer.className = 'w';
    outer.style.setProperty('--i', i);
    inner.textContent = word;
    outer.append(inner);
    el.append(outer, i < words.length - 1 ? ' ' : '');
  });
});

const animated = $$('[data-split], .reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  animated.forEach((el) => observer.observe(el));
} else {
  animated.forEach((el) => el.classList.add('in'));
}

/* Header and navigation */
const header = $('.site-header');
const nav = $('#nav');
const navToggle = $('.nav-toggle');

function setNav(open) {
  nav.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
}
navToggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => {
  if (e.target.closest('a')) setNav(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setNav(false);
});

function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Inquiry wizard */
const EMAIL = 'balik.jozef@azet.sk';
const wizard = $('#wizard');
const steps = $$('.wizard-step', wizard);
const bars = $$('.wizard-progress i', wizard);
const back = $('.wizard-back', wizard);
const summary = $('.wizard-summary', wizard);
const done = $('.wizard-done', wizard);
const groups = ['Zariadenie', 'Potrebujem'];
let step = 0;

const picked = (name) => $(`input[name="${name}"]:checked`, wizard)?.value ?? '';

function showStep(i) {
  step = i;
  done.hidden = true;
  steps.forEach((el, n) => el.classList.toggle('is-active', n === i));
  bars.forEach((el, n) => el.classList.toggle('on', n <= i));
  back.hidden = i === 0;
  if (i === 2) summary.textContent = groups.map(picked).filter(Boolean).join(' · ');
}

function pick(name, value) {
  const input = $$(`input[name="${name}"]`, wizard).find((el) => el.value === value);
  if (input) input.checked = true;
}

$$('.option', wizard).forEach((option) => option.addEventListener('click', (e) => {
  // The label click is re-dispatched on its input; advance only once, after the radio is checked.
  if (e.target.tagName === 'INPUT' && step < 2) setTimeout(() => showStep(step + 1), 160);
}));

back.addEventListener('click', () => showStep(Math.max(0, step - 1)));

wizard.addEventListener('submit', (e) => {
  e.preventDefault();
  if (step < 2) {
    if (picked(groups[step])) showStep(step + 1);
    return;
  }
  const data = new FormData(wizard);
  const field = (name) => String(data.get(name) ?? '').trim();
  const missing = $$('[required]', steps[2]).filter((el) => {
    const empty = !el.value.trim();
    el.setAttribute('aria-invalid', String(empty));
    return empty;
  });
  if (missing.length) {
    missing[0].focus();
    return;
  }

  const topic = groups.map(picked).filter(Boolean).join(' – ');
  const body = [
    'Dobrý deň,',
    '',
    `mám záujem o: ${topic}`,
    '',
    `Meno: ${field('Meno')}`,
    `Telefón: ${field('Telefón')}`,
    `Obec: ${field('Obec')}`,
    `Poznámka: ${field('Poznámka')}`,
  ].join('\n');
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Dopyt: ${topic}`)}&body=${encodeURIComponent(body)}`;

  steps.forEach((el) => el.classList.remove('is-active'));
  done.hidden = false;
});

/* Links elsewhere on the page can open the wizard with answers filled in */
$$('a[data-device]').forEach((link) => link.addEventListener('click', () => {
  pick(groups[0], link.dataset.device);
  if (link.dataset.need) pick(groups[1], link.dataset.need);
  showStep(link.dataset.need ? 2 : 1);
}));

$('#year').textContent = new Date().getFullYear();
