const $ = id => document.getElementById(id);

// Navigation: oben durchsichtig, beim Scrollen weiß
const nav = $('nav'), burger = $('burger'), menu = $('menu');
const navPruefen = () => nav.classList.toggle('fest', scrollY > 60 || menu.classList.contains('open'));
addEventListener('scroll', navPruefen, { passive: true });
const menuSetzen = offen => {
  menu.classList.toggle('open', offen);
  burger.setAttribute('aria-expanded', offen);
  burger.setAttribute('aria-label', offen ? 'Close menu' : 'Open menu');
  navPruefen();
};
navPruefen();
burger.addEventListener('click', () => menuSetzen(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menuSetzen(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') menuSetzen(false); });

// Videos: Handy bekommt 720p. Bei „weniger Bewegung“ bleibt das Standbild.
const heroVideo = $('heroVideo');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const gross = matchMedia('(min-width: 901px)').matches;
  const wache = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) return v.pause();
    if (!v.src) v.src = (gross && v.dataset.gross) || v.dataset.klein;
    v.play().catch(() => {});
  }));
  [heroVideo, $('workVideo')].forEach(v => wache.observe(v));
}

// Vorher/Nachher: ziehen und Projekt wechseln
const cmp = $('cmp'), regler = cmp.querySelector('input');
const reglerSetzen = () => cmp.style.setProperty('--x', regler.value + '%');
regler.addEventListener('input', reglerSetzen);
const auswahl = (knoepfe, aktiv) => knoepfe.forEach(k => k.setAttribute('aria-pressed', k === aktiv));
const baKnoepfe = document.querySelectorAll('#baListe button');
baKnoepfe.forEach(b => b.addEventListener('click', () => {
  auswahl(baKnoepfe, b);
  $('cmpVor').src = `img/ba${b.dataset.n}-before.webp`;
  $('cmpNach').src = `img/ba${b.dataset.n}-after.webp`;
  regler.value = 50;
  reglerSetzen();
}));

// Farbton wählen
const tnKnoepfe = document.querySelectorAll('#tnWahl button');
tnKnoepfe.forEach(b => b.addEventListener('click', () => {
  auswahl(tnKnoepfe, b);
  document.querySelectorAll('#tnBild img').forEach(i => i.classList.toggle('an', i.dataset.t === b.dataset.t));
  $('tnText').textContent = b.dataset.d;
}));

// Galerie-Pfeile
const strip = $('strip');
$('weiter').addEventListener('click', () => strip.scrollBy({ left: strip.clientWidth * .7, behavior: 'smooth' }));
$('zurueck').addEventListener('click', () => strip.scrollBy({ left: -strip.clientWidth * .7, behavior: 'smooth' }));

// Links mit data-was wählen im Formular die passende Leistung aus
const form = $('form'), quick = $('quick');
document.querySelectorAll('[data-was]').forEach(a => a.addEventListener('click', () => { form.elements.was.value = a.dataset.was; }));

// Kurzformular: Angaben ins große Formular übernehmen
quick.addEventListener('submit', e => {
  e.preventDefault();
  ['was', 'name', 'tel', 'zip'].forEach(n => { form.elements[n].value = quick.elements[n].value; });
  $('contact').scrollIntoView();
  form.elements.text.focus({ preventScroll: true });
});

// Foto-Auswahl anzeigen
$('fotos').addEventListener('change', e => {
  const n = e.target.files.length;
  $('fotoText').textContent = n ? n + (n === 1 ? ' photo selected' : ' photos selected') : 'Add photos';
});

// Entwurf: Formular sendet nichts
form.addEventListener('submit', e => {
  e.preventDefault();
  form.reset();
  $('fotoText').textContent = 'Add photos';
  $('ok').textContent = 'Thank you! This is a design concept, so nothing was sent.';
});

// Leiste am Handy: nach dem Startbild, nicht über dem Formular
const leiste = $('leiste'), sichtbar = new Set();
const leistenWache = new IntersectionObserver(es => {
  es.forEach(e => e.isIntersecting ? sichtbar.add(e.target) : sichtbar.delete(e.target));
  leiste.classList.toggle('an', !sichtbar.size);
});
[$('hero'), $('contact')].forEach(el => leistenWache.observe(el));
