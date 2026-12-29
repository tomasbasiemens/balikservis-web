const root = document.documentElement;
root.classList.add('js');

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function setAccent(color) {
  root.style.setProperty('--accent', color);
}

function markTabs(tabs, active) {
  tabs.forEach((tab, n) => {
    tab.classList.toggle('is-active', n === active);
    tab.classList.toggle('is-done', n < active);
    tab.setAttribute('aria-selected', String(n === active));
    tab.tabIndex = n === active ? 0 : -1;
  });
}

function arrowKeys(tabs, select) {
  tabs.forEach((tab, i) => tab.addEventListener('keydown', (e) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + tabs.length) % tabs.length;
    select(next);
    tabs[next].focus();
  }));
}

/* Navigation */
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

const progress = $('.scroll-progress');
function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 16);
  const max = root.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Hero sectors */
const hero = $('.hero');
const heroTabs = $$('.hero-tab', hero);
const slideGroups = $$('[data-slides]', hero).map((group) => [...group.children]);
const hudCode = $('[data-hud="code"]', hero);
const hudRead = $('[data-hud="read"]', hero);
let sector = 0;

function setSector(next, manual) {
  if (manual) hero.classList.add('is-manual');
  if (next === sector) return;
  slideGroups.forEach((slides) => slides.forEach((el, n) => {
    el.classList.toggle('is-prev', n === sector);
    el.classList.toggle('is-active', n === next);
  }));
  markTabs(heroTabs, next);
  const { accent, code, read } = heroTabs[next].dataset;
  setAccent(accent);
  hudCode.textContent = code;
  hudRead.textContent = read;
  sector = next;
}

heroTabs.forEach((tab, i) => tab.addEventListener('click', () => setSector(i, true)));
arrowKeys(heroTabs, (i) => setSector(i, true));
// The active tab's progress bar finishing is what advances the auto-rotation.
hero.addEventListener('animationend', (e) => {
  if (e.target.matches('.bar i')) setSector((sector + 1) % heroTabs.length, false);
});

/* Service panels */
const panels = $$('.panel');
panels.forEach((panel) => $('.panel-tab', panel).addEventListener('click', () => {
  panels.forEach((p) => {
    const active = p === panel;
    p.classList.toggle('is-active', active);
    $('.panel-tab', p).setAttribute('aria-expanded', String(active));
  });
}));

/* Stepper */
const stepTabs = $$('.step-tab');
const stepPanels = $$('.step-panel');
const stepBar = $('.step-tabs');

function setStep(i) {
  markTabs(stepTabs, i);
  stepPanels.forEach((panel, n) => panel.classList.toggle('is-active', n === i));
  stepBar.style.setProperty('--p', (i + 1) / stepTabs.length);
}
stepTabs.forEach((tab, i) => {
  tab.addEventListener('click', () => setStep(i));
  tab.addEventListener('mouseenter', () => setStep(i));
});
arrowKeys(stepTabs, setStep);

/* Quick inquiry */
const config = $('.config');
const summary = $('.config-summary', config);
const mailLink = $('#cfg-mail');

function updateInquiry() {
  const device = $('input[name="device"]:checked', config);
  const need = $('input[name="need"]:checked', config).value;
  summary.textContent = `${device.value} — ${need}`;
  const subject = `Dopyt: ${device.value} – ${need}`;
  const body = `Dobrý deň,\n\nmám záujem o službu: ${device.value} – ${need}.\n\nObec / adresa:\nPopis:\nTelefón:\n`;
  mailLink.href = `mailto:balik.jozef@azet.sk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return device;
}
config.addEventListener('change', () => setAccent(updateInquiry().dataset.accent));
updateInquiry();

$$('[data-device]').forEach((link) => link.addEventListener('click', () => {
  const input = $$('input[name="device"]', config).find((el) => el.value === link.dataset.device);
  if (!input) return;
  input.checked = true;
  setAccent(updateInquiry().dataset.accent);
}));

/* Scroll reveal */
const revealEls = $$('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

$('#year').textContent = new Date().getFullYear();
