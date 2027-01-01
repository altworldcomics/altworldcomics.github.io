'use strict';
const list = document.querySelector('#free-list');
document.querySelector('#year').textContent = new Date().getFullYear();
function element(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
function link(label, url, cls) {
  const el = element('a', cls, label);
  el.href = url;
  return el;
}
function card(comic) {
  const ready = comic.status === 'published' && Array.isArray(comic.pages) && comic.pages.length > 0;
  const article = element('article', 'free-card');
  const art = element('div', 'free-art');
  const img = element('img');
  img.src = (ready && (comic.cover || comic.pages[0])) || comic.seriesArt || comic.cover || '';
  img.alt = ready ? comic.title + ' cover' : 'Artwork from the main series';
  img.loading = 'lazy';
  img.addEventListener('error', () => { img.remove(); art.classList.add('no-art'); });
  art.append(img);
  if (!ready) art.append(element('span', 'art-label', 'Main series artwork'));
  const content = element('div', 'free-copy');
  content.append(element('span', 'free-status ' + (ready ? 'available' : ''), ready ? 'Free to read' : 'Coming Soon'));
  content.append(element('h2', '', comic.title), element('p', 'free-meta', [comic.edition, comic.genre].filter(Boolean).join(' · ')));
  if (comic.description) content.append(element('p', 'free-description', comic.description));
  const actions = element('div', 'free-actions');
  if (ready) {
    actions.append(link('Read online →', 'reader.html?comic=' + encodeURIComponent(comic.id), 'free-button primary'));
    if (comic.detailUrl) actions.append(link('Comic details', comic.detailUrl, 'series-link'));
    if (comic.pdf) { const download = link('Download PDF', comic.pdf, 'free-button'); download.download = ''; actions.append(download); }
  } else if (comic.seriesUrl) {
    actions.append(link('Explore the main series →', comic.seriesUrl, 'series-link'));
  }
  content.append(actions);
  article.append(art, content);
  return article;
}
fetch('catalog.json', {cache: 'no-cache'}).then(r => {
  if (!r.ok) throw new Error('Catalogue unavailable');
  return r.json();
}).then(data => {
  list.replaceChildren(...data.comics.map(card));
  if (!data.comics.length) list.append(element('p', 'subtle', 'Free comics are coming soon.'));
}).catch(() => { if (!list.querySelector('.free-card')) list.replaceChildren(element('p', 'subtle', 'The catalogue could not load. Please refresh to try again.')); });
