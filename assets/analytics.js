// Optional, first-party site measurement. Never load the tag on previews or other projects.
(() => {
  const id = 'G-Q44YRJB2B8';
  const key = 'jiawei-research:analytics:v1';
  const panel = document.querySelector('#analytics-options');
  const settings = document.querySelector('#analytics-settings');
  if (!panel || !settings || location.hostname !== 'jiaweiliu-research.github.io' ||
      !['/', '/index.html', '/zh.html'].includes(location.pathname)) return;

  const details = panel.querySelector('details');
  const buttons = panel.querySelectorAll('[data-choice]');
  const current = panel.querySelector('[data-current]');
  const isZh = document.documentElement.lang === 'zh-CN';
  const read = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  let choice = read();
  let enabled = false;
  const tag = function () { window.dataLayer.push(arguments); };
  function start() {
    if (enabled || choice !== 'allow') return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = tag;
    tag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    tag('js', new Date());
    let source = '';
    try { source = new URL(document.referrer).origin; } catch { /* Direct visit */ }
    tag('config', id, {
      page_location: location.origin + (isZh ? '/zh.html' : '/'),
      page_referrer: source, site_language: isZh ? 'zh' : 'en',
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_domain: location.hostname, cookie_expires: 15552000, cookie_update: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }

  function stop() {
    window['ga-disable-' + id] = true;
    enabled = false;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; Secure';
    }
    // Discard Google's in-memory listeners, including enhanced measurement.
    location.reload();
  }
  function show(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
    details.open = false;
    current.hidden = !['allow','decline'].includes(choice);
    current.textContent = choice === 'allow' ? (isZh ? '已允许' : 'Allowed') :
      (isZh ? '已拒绝' : 'Declined');
  }
  settings.hidden = false;
  settings.addEventListener('click', () => {
    show(panel.hidden);
    if (!panel.hidden) panel.focus({preventScroll:true});
  });
  for (const button of buttons) {
    button.addEventListener('click', () => {
      choice = button.dataset.choice;
      try { localStorage.setItem(key, choice); } catch { /* Session-only choice */ }
      show(false);
      if (choice === 'allow') start();
      else if (enabled) stop();
    });
  }
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') show(false);
  });
  function sync() {
    const saved = read();
    if (choice === saved) return;
    choice = saved;
    if (enabled && choice !== 'allow') return stop();
    show(!['allow','decline'].includes(choice));
    start();
  }
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) sync();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  show(!['allow','decline'].includes(choice));
  start();

  // Measure only the predefined website controls. Never send free-form text.
  function track(e) {
    if (!enabled || (e.type === 'auxclick' && e.button !== 1)) return;
    const el = e.target.closest('a,button');
    if (!el) return;
    const report = (event, item) => tag('event', event, {content_id: item, send_to: id});
    if (el.matches('.languages a')) report('language_switch', el.hreflang);
    else if (el.matches('.profiles a')) report('profile_click', el.getAttribute('aria-label'));
    else if (el.matches('.launch')) report('analyzer_open', 'smart_fe_rgb');
    else if (el.matches('.software a[href*="github.com/"]')) report('profile_click', 'GitHub');
    else if (el.matches('.doi')) {
      report(el.hostname === 'doi.org' ? 'doi_click' : 'patent_click', el.closest('article').id);
    } else if (el.matches('.study figure a, .study button')) {
      report('figure_open', el.closest('.study').id);
    }
  }
  document.addEventListener('click', track);
  document.addEventListener('auxclick', track);
})();
