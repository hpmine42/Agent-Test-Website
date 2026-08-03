import * as THREE from 'three';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { webglScene } from './webgl.js';
import { initCursor } from './cursor.js';

gsap.registerPlugin(ScrollTrigger);

/* ============ LENIS SMOOTH SCROLL ============ */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lenis = new Lenis({
  duration: reducedMotion ? 0.1 : 1.4,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: !reducedMotion,
  smoothTouch: false,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => { lenis.raf(time * 1000); });
gsap.ticker.lagSmoothing(0);

/* ============ LOADER ============ */
const loader = document.getElementById('loader');
const loaderBar = document.getElementById('loader-bar');
const loaderPercent = document.getElementById('loader-percent');

let progress = 0;
const loadInterval = setInterval(() => {
  progress += Math.random() * 14;
  if (progress > 100) progress = 100;
  loaderBar.style.width = progress + '%';
  loaderPercent.textContent = Math.floor(progress);
  if (progress >= 100) {
    clearInterval(loadInterval);
    setTimeout(initAfterLoad, 300);
  }
}, 90);

function initAfterLoad() {
  loader.classList.add('hidden');
  document.body.classList.add('loaded');
  webglScene.start();
  runHeroEntry();
}

/* ============ WEBGL ============ */
webglScene.init();

/* ============ CURSOR ============ */
initCursor();

/* ============ HERO ENTRY ============ */
function runHeroEntry() {
  const words = document.querySelectorAll('.hero-word');
  const sub = document.querySelector('.hero-sub');
  const ctas = document.querySelector('.hero-ctas');
  const scrollInd = document.getElementById('scroll-ind');

  words.forEach((w, i) => {
    setTimeout(() => w.classList.add('show'), 200 + i * 140);
  });
  setTimeout(() => sub.classList.add('show'), 900);
  setTimeout(() => ctas.classList.add('show'), 1050);
  setTimeout(() => scrollInd.classList.add('show'), 1300);
}

/* ============ CLOCK ============ */
function updateClock() {
  const el = document.getElementById('clock');
  if (!el) return;
  const now = new Date();
  const berlin = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
  const h = String(berlin.getHours()).padStart(2, '0');
  const m = String(berlin.getMinutes()).padStart(2, '0');
  const s = String(berlin.getSeconds()).padStart(2, '0');
  el.textContent = `${h}:${m}:${s} CET`;
}
setInterval(updateClock, 1000);
updateClock();

/* ============ NAV SCROLL STATE ============ */
const nav = document.getElementById('nav');
const navProgress = document.getElementById('nav-progress');
lenis.on('scroll', ({ scroll, limit }) => {
  if (scroll > 60) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
  const pct = limit > 0 ? (scroll / limit) * 100 : 0;
  navProgress.style.width = pct + '%';
});

/* ============ SMOOTH SCROLL LINKS ============ */
document.querySelectorAll('[data-scroll-to]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('data-scroll-to'));
    if (target) {
      lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      document.getElementById('mobile-menu').classList.remove('open');
      document.getElementById('menu-btn').classList.remove('active');
    }
  });
});

/* ============ MOBILE MENU ============ */
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
menuBtn.addEventListener('click', () => {
  menuBtn.classList.toggle('active');
  mobileMenu.classList.toggle('open');
  if (mobileMenu.classList.contains('open')) lenis.stop();
  else lenis.start();
});

/* ============ SCROLL REVEALS ============ */
document.querySelectorAll('[data-fade]').forEach((el, i) => {
  gsap.fromTo(el,
    { y: 40, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
      delay: (i % 3) * 0.08
    }
  );
});

document.querySelectorAll('.reveal-text').forEach(el => {
  gsap.fromTo(el,
    { y: 40, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' } }
  );
});

/* ============ WORK ITEMS HOVER (preview follow) ============ */
document.querySelectorAll('.work-item').forEach(item => {
  const preview = item.querySelector('.work-preview');
  if (!preview) return;
  item.addEventListener('mousemove', (e) => {
    const rect = item.getBoundingClientRect();
    const y = e.clientY - rect.top;
    gsap.to(preview, { y: y - 100, x: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
  });
});

/* ============ MAGNETIC BUTTONS ============ */
document.querySelectorAll('.magnetic').forEach(el => {
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(el, { x: x * 0.25, y: y * 0.35, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
  });
  el.addEventListener('mouseleave', () => {
    gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
  });
});

/* ============ STATEMENT ROTATOR ============ */
const words = document.querySelectorAll('#statement-word span');
let currentWord = 0;
ScrollTrigger.create({
  trigger: '#statement',
  start: 'top 60%',
  end: 'bottom 40%',
  onEnter: () => rotate(),
  onEnterBack: () => rotate(),
});
function rotate() {
  words.forEach(w => w.classList.remove('active'));
  words[currentWord].classList.add('active');
  currentWord = (currentWord + 1) % words.length;
}
// Auto-cycle while in view
setInterval(() => {
  const st = document.getElementById('statement');
  const rect = st.getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3) {
    rotate();
  }
}, 2400);

/* ============ STAT COUNT-UP ============ */
document.querySelectorAll('.stat-num[data-count]').forEach(el => {
  const target = parseInt(el.dataset.count, 10);
  ScrollTrigger.create({
    trigger: el, start: 'top 85%',
    onEnter: () => {
      gsap.to({ val: 0 }, {
        val: target, duration: 2, ease: 'power2.out',
        onUpdate: function() { el.textContent = Math.floor(this.targets()[0].val); }
      });
    },
    once: true
  });
});

/* ============ MARQUEE SPEED ON SCROLL ============ */
const marqueeTrack = document.querySelector('.marquee-track');
if (marqueeTrack) {
  gsap.to(marqueeTrack, {
    xPercent: -10,
    ease: 'none',
    scrollTrigger: {
      trigger: '.marquee-section',
      start: 'top bottom', end: 'bottom top', scrub: true
    }
  });
}

/* ============ PARALLAX HERO ============ */
gsap.to('.hero-content', {
  y: -120,
  opacity: 0.3,
  ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
});

/* ============ EXPOSE FOR WEBGL SCROLL ============ */
window.GLACIAR = { lenis, ScrollTrigger };
