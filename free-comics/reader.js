'use strict';
const $ = id => document.getElementById(id);
const stage = $('stage'), pages = $('pages'), message = $('message');
const mobile = matchMedia('(max-width: 700px)');
const id = new URLSearchParams(location.search).get('comic');
let comic, index = 0, zoom = 1, spread = false, start = null;
let renderVersion = 0;
let readingCountStarted = false;
// Record one successful reader opening for the published issue, never page turns.
function countReading() {
  if (readingCountStarted) return;
  readingCountStarted = true;
  const analytics = document.createElement('script');
  analytics.async = true;
  analytics.src = 'https://gc.zgo.at/count.js';
  analytics.setAttribute('data-goatcounter', 'https://altworldcomics.goatcounter.com/count');
  analytics.setAttribute('data-goatcounter-settings', JSON.stringify({no_onload:true,no_events:true}));
  analytics.addEventListener('load', () => {
    if (typeof window.goatcounter?.count !== 'function') return;
    window.goatcounter.count({
      path: '/free-comics/reader.html?comic=' + encodeURIComponent(comic.id),
      title: comic.title
    });
  }, {once:true});
  document.head.append(analytics);
}
const storageKey = () => 'altworld-reader:' + comic.id;
const number = v => Number.isInteger(v) && v >= 0 ? v : 0;
function remembered() { try { return number(Number(localStorage.getItem(storageKey()))); } catch { return 0; } }
function save() { try { localStorage.setItem(storageKey(), String(index)); } catch {} }
function double() { return spread && !mobile.matches; }
function visibleCount() { return double() && index > 0 && index < comic.pages.length - 1 ? 2 : 1; }
function aligned(n) { return double() && n > 0 ? (n % 2 === 0 ? n - 1 : n) : n; }
function go(n) {
  index = aligned(Math.max(0, Math.min(comic.pages.length - 1, n)));
  save(); render();
}
function forward() { if (index + visibleCount() < comic.pages.length) go(index + visibleCount()); }
function back() { if (index > 0) go(index - (double() && index > 1 ? 2 : 1)); }
function resize(resetScroll = false) {
  const imgs = [...pages.querySelectorAll('img')];
  if (!imgs.length) return;
  const pad = parseFloat(getComputedStyle(stage).paddingLeft) * 2;
  const gap = parseFloat(getComputedStyle(pages).gap) || 0;
  const width = Math.max(1, stage.clientWidth - pad - gap * (imgs.length - 1)) / imgs.length;
  const height = Math.max(1, stage.clientHeight - pad);
  imgs.forEach(img => {
    const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 2/3;
    const fitWidth = Math.min(width, height * ratio);
    img.style.width = Math.floor(fitWidth * zoom) + 'px';
    img.style.height = Math.floor(fitWidth * zoom / ratio) + 'px';
  });
  if (resetScroll) {stage.scrollTop = 0; stage.scrollLeft = 0;}
}
function render() {
  const version = ++renderVersion;
  pages.replaceChildren();
  const count = visibleCount();
  for (let n = index; n < index + count; n++) {
    const img = document.createElement('img');
    img.alt = comic.title + ' — page ' + (n + 1);
    // Size the image immediately, then adjust to its natural aspect ratio.
    img.addEventListener('load', () => { if (version === renderVersion) { resize(); countReading(); } });
    img.addEventListener('error', () => {
      if (version !== renderVersion) return;
      const error = document.createElement('div');
      error.className = 'page-error'; error.textContent = 'Page ' + (n + 1) + ' could not load. ';
      const retry = document.createElement('button'); retry.textContent = 'Retry'; retry.addEventListener('click', render);
      error.append(retry); img.replaceWith(error);
    });
    img.src = comic.pages[n]; pages.append(img);
  }
  $('jump').value = String(index);
  $('total').textContent = '/ ' + comic.pages.length;
  $('position').textContent = 'Page ' + (index + 1) + (count === 2 ? ' to ' + (index + 2) : '') + ' of ' + comic.pages.length;
  $('previous').disabled = index === 0;
  $('next').disabled = index + count >= comic.pages.length;
  $('progress').value = index + count;
  resize(true);
  for (let n = index + count; n < Math.min(index + count + 2, comic.pages.length); n++) { const preload = new Image(); preload.src = comic.pages[n]; }
}
function setZoom(n) {
  zoom = Math.min(3, Math.max(1, n));
  stage.style.touchAction = zoom > 1 ? 'pan-x pan-y pinch-zoom' : 'pan-y pinch-zoom';
  $('fit').textContent = zoom === 1 ? 'Fit' : Math.round(zoom * 100) + '%';
  $('zoom-out').disabled = zoom <= 1; $('zoom-in').disabled = zoom >= 3;
  resize();
}
function toggleSpread() {
  spread = !spread;
  $('spread').setAttribute('aria-pressed', String(spread));
  $('spread').textContent = spread ? '1 page' : '2 pages';
  go(index);
}
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    const promise = $('reader').requestFullscreen?.();
    if (promise) promise.catch(() => {});
  } else document.exitFullscreen?.().catch(() => {});
}
document.addEventListener('fullscreenchange', () => {
  $('fullscreen').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; resize();
});
function bind() {
  $('previous').onclick = back; $('next').onclick = forward;
  $('jump').onchange = e => go(Number(e.target.value));
  $('spread').onclick = toggleSpread;
  $('zoom-out').onclick = () => setZoom(zoom - .25);
  $('zoom-in').onclick = () => setZoom(zoom + .25);
  $('fit').onclick = () => setZoom(1);
  $('fullscreen').onclick = toggleFullscreen;
  if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
  window.addEventListener('resize', () => resize());
  mobile.addEventListener('change', () => go(index));
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(SELECT|INPUT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); forward(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
  });
  stage.addEventListener('touchstart', e => { start = e.touches.length === 1 && zoom === 1 ? {x:e.touches[0].clientX,y:e.touches[0].clientY} : null; }, {passive:true});
  stage.addEventListener('touchmove', e => { if (e.touches.length !== 1) start = null; }, {passive:true});
  stage.addEventListener('touchcancel', () => {start = null;}, {passive:true});
  stage.addEventListener('touchend', e => {
    if (!start || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
    start = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? forward() : back();
  }, {passive:true});
}
async function init() {
  try {
    const r = await fetch('catalog.json', {cache:'no-cache'});
    if (!r.ok) throw new Error('The catalogue could not load.');
    const data = await r.json();
    comic = data.comics.find(c => c.id === id && c.status === 'published' && Array.isArray(c.pages) && c.pages.length);
    if (!comic) { message.textContent = 'This comic is not available yet. Return to Free Comics to explore the catalogue.'; return; }
    $('title').textContent = comic.title;
    document.title = comic.title + ' | AltWorld Comics';
    comic.pages.forEach((_, n) => { const option = document.createElement('option'); option.value = String(n); option.textContent = String(n+1); $('jump').append(option); });
    $('progress').max = comic.pages.length;
    if (comic.pdf) { $('pdf').href = comic.pdf; $('pdf').hidden = false; }
    if (comic.seriesUrl) { $('series').href = comic.seriesUrl; $('series').hidden = false; }
    message.hidden = true; pages.hidden = false; $('controls').hidden = false; $('tools').hidden = false;
    bind(); setZoom(1);
    go(remembered());
  } catch (error) { message.textContent = 'Unable to load the comic. Please refresh or return to Free Comics.'; }
}
init();
