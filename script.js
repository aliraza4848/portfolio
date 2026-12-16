// Apni contact details yahan likhein. Khali field ka button nahi dikhega.
const CONTACT = {
  whatsapp: '923484850225',   // e.g. '923001234567' (country code, no + or spaces)
  email: '',      // e.g. 'name@example.com'
  linkedin: '',   // full profile URL
  phone: '+923484850225'
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('#year').textContent = new Date().getFullYear();

// Contact buttons
const links = [
  CONTACT.phone && ['Call +92 348 4850225', 'tel:' + CONTACT.phone],
  CONTACT.whatsapp && ['WhatsApp me', 'https://wa.me/' + CONTACT.whatsapp],
  CONTACT.email && ['Email me', 'mailto:' + CONTACT.email],
  CONTACT.linkedin && ['LinkedIn', CONTACT.linkedin]
].filter(Boolean);
links.forEach(([text, href], i) => {
  const a = document.createElement('a');
  a.className = i ? 'btn ghost' : 'btn';
  a.textContent = text;
  a.href = href;
  if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
  $('#contactLinks').append(a);
});

// Count-up numbers
function count(el) {
  const end = +el.dataset.count, dec = +(el.dataset.dec || 0);
  const show = v => el.textContent = (el.dataset.prefix || '') +
    v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) +
    (el.dataset.suffix || '');
  if (still) return show(end);
  let t0;
  requestAnimationFrame(function step(t) {
    t0 ??= t;
    const p = clamp((t - t0) / 1800);
    show(end * (1 - Math.pow(1 - p, 4)));
    if (p < 1) requestAnimationFrame(step);
  });
}

const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  $$('[data-count]', e.target).forEach(count);
  if (e.target.dataset.count) count(e.target);
  io.unobserve(e.target);
}), { threshold: 0.15 });
$$('.reveal, .floaters .chip b').forEach(el => io.observe(el));

// About: split into words
const words = $('#words');
words.innerHTML = words.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
const spans = $$('span', words);

// Rotating headline
const phrases = ['real leads.', 'more clicks.', 'bigger reach.', 'brand growth.'];
let p = 0;
if (!still) setInterval(() => {
  const el = $('#rotate');
  el.classList.add('out');
  setTimeout(() => { el.textContent = phrases[++p % phrases.length]; el.classList.remove('out'); }, 350);
}, 2800);

// Scroll-driven animation
const hs = $('.hscroll'), htrack = $('#htrack'), track = $('#track');
const stack = $$('.stack article'), tilts = $$('.tilt'), para = $$('[data-speed]');
let dist = 0, marqueeX = 0, lastY = scrollY, boost = 0;

// duplicate logos for a seamless loop
track.innerHTML += track.innerHTML;

// smooth, weighted scrolling (falls back to normal scroll if the library is not loaded)
if (window.Lenis && !still) {
  document.documentElement.style.scrollBehavior = 'auto';
  new Lenis({ autoRaf: true, lerp: 0.085, anchors: true });
}

// timeline: a curve through the step cards
const path = $('#path'), line = $('svg path', path), steps = $$('.step', path);
let lineLen = 0;
function drawPath() {
  const pts = steps.map((s, i) => [
    s.offsetLeft + (i % 2 ? 0 : s.offsetWidth), s.offsetTop + s.offsetHeight / 2
  ]);
  if (innerWidth <= 860) pts.forEach(p => p[0] = 8);
  line.setAttribute('d', pts.map((p, i) => {
    if (!i) return 'M' + p;
    const q = pts[i - 1], my = (q[1] + p[1]) / 2;
    return 'C' + [q[0], my] + ' ' + [p[0], my] + ' ' + p;
  }).join(''));
  lineLen = line.getTotalLength();
  line.style.strokeDasharray = lineLen;
}

// big "What I do" heading comes into focus word by word
const focusHead = $('.services h2');
focusHead.classList.remove('reveal');
focusHead.innerHTML = focusHead.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');

function size() {
  const box = $('.sticky');
  dist = Math.max(0, htrack.scrollWidth - box.clientWidth + parseFloat(getComputedStyle(box).paddingLeft));
  hs.style.height = dist + innerHeight + 'px';
  drawPath();
  onScroll();
}

function onScroll() {
  const y = scrollY, vh = innerHeight;
  $('#progress').style.transform = `scaleX(${y / (document.body.scrollHeight - vh)})`;
  $('#nav').classList.toggle('solid', y > 40);

  // side menu: appears after the hero and marks the current section
  $('#side').classList.toggle('show', y > vh * 0.7);
  let current = '#top';
  $$('.side .links a').forEach(a => {
    const sec = $(a.hash);
    if (sec && sec.getBoundingClientRect().top < vh * 0.4) current = a.hash;
  });
  $$('.side .links a').forEach(a => a.classList.toggle('on', a.hash === current));

  htrack.style.transform = `translateX(${-clamp(-hs.getBoundingClientRect().top / (dist || 1)) * dist}px)`;

  const wr = words.getBoundingClientRect();
  const lit = clamp((vh * 0.85 - wr.top) / (wr.height + vh * 0.3)) * spans.length;
  spans.forEach((s, i) => s.classList.toggle('on', i < lit));

  if (still) return;

  const pr = path.getBoundingClientRect();
  line.style.strokeDashoffset = lineLen * (1 - clamp((vh * 0.7 - pr.top) / pr.height));

  const fr = focusHead.getBoundingClientRect();
  const sharp = clamp((vh - fr.top) / (vh * 0.55)) * focusHead.children.length;
  [...focusHead.children].forEach((w, i) => {
    const t = clamp(sharp - i);
    w.style.filter = `blur(${(1 - t) * 10}px)`;
    w.style.opacity = 0.15 + t * 0.85;
  });

  // the card nearest the middle stays bright
  $$('.card').forEach(c => {
    const r = c.getBoundingClientRect();
    const off = clamp(Math.abs(r.left + r.width / 2 - (innerWidth + (innerWidth >= 1200 ? 240 : 0)) / 2) / innerWidth * 1.4 - 0.15);
    c.style.scale = 1 - off * 0.08;
    c.style.filter = `brightness(${1 - off * 0.55})`;
  });

  if (y < vh * 1.2) {
    para.forEach(el => el.style.translate = `0 ${y * el.dataset.speed * -0.6}px`);
    const h = $('#heroInner');
    h.style.opacity = 1 - clamp(y / (vh * 0.8));
    h.style.transform = `translateY(${y * 0.25}px) scale(${1 - clamp(y / vh) * 0.08})`;
  }

  tilts.forEach(el => {
    const t = clamp((vh - el.parentElement.getBoundingClientRect().bottom + el.offsetHeight) / (vh * 0.6));
    el.style.transform = `perspective(1400px) rotateX(${(1 - t) * 22}deg) scale(${0.9 + t * 0.1})`;
  });

  // cards underneath shrink as the next one slides over
  stack.forEach((card, i) => {
    const next = stack[i + 1];
    if (!next) return;
    const cover = clamp(1 - (next.getBoundingClientRect().top - card.getBoundingClientRect().top) / card.offsetHeight);
    card.style.scale = 1 - cover * 0.06;
    card.style.filter = `brightness(${1 - cover * 0.35})`;
  });
}

// Marquee speeds up while scrolling
function loop() {
  boost += (Math.abs(scrollY - lastY) * 0.25 - boost) * 0.08;
  lastY = scrollY;
  marqueeX = (marqueeX - 0.7 - boost) % (track.scrollWidth / 2);
  track.style.transform = `translateX(${marqueeX}px)`;
  requestAnimationFrame(loop);
}
if (!still) loop();

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', size);
addEventListener('load', size);
size();

// Cursor glow
addEventListener('pointermove', e => {
  $('#glow').style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

// Click a screenshot to zoom
const box = $('#lightbox');
$$('.zoomable').forEach(img => img.addEventListener('click', () => {
  $('img', box).src = img.src;
  $('img', box).alt = img.alt;
  box.showModal();
}));
box.addEventListener('click', e => { if (e.target.tagName !== 'IMG') box.close(); });
