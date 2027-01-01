/* AltWorld Comics – public site traffic; comic reader tracks its own opens. */
(function () {
  'use strict';
  const root = location.pathname === '/' || location.pathname === '/index.html';
  const sections = {books:'Books', comics:'Comics', authors:'Authors', gallery:'Gallery', about:'About'};
  let lastPath = null;
  let loaded = false;
  function track() {
    if (!loaded || typeof window.goatcounter?.count !== 'function') return;
    let path = location.pathname.replace(/\/index\.html$/, '/');
    let title = document.title;
    if (root) {
      const section = location.hash.slice(1);
      path = '/';
      if (Object.prototype.hasOwnProperty.call(sections, section)) {
        path = '/#' + section;
        title = sections[section] + ' | AltWorld Comics';
      }
    }
    if (path === lastPath) return;
    lastPath = path;
    window.goatcounter.count({path:path,title:title});
  }
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.setAttribute('data-goatcounter', 'https://altworldcomics.goatcounter.com/count');
  script.setAttribute('data-goatcounter-settings', JSON.stringify({no_onload:true,no_events:true}));
  script.addEventListener('load', function () { loaded = true; track(); }, {once:true});
  if (root) window.addEventListener('hashchange', track);
  document.head.append(script);
})();
