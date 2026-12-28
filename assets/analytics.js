// Run on the published homepage only. Never measure local previews or other projects.
(() => {
  const id = 'G-Q44YRJB2B8';
  if (location.hostname !== 'jiaweiliu-research.github.io' ||
      !['/', '/index.html', '/zh.html'].includes(location.pathname)) return;

  const pref = 'jiawei-research:analytics:v1';
  const button = document.getElementById('analytics-optout');
  const status = document.getElementById('analytics-status');
  const zh = document.documentElement.lang === 'zh-CN';
  const privateMode = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const read = () => {
    try { return localStorage.getItem(pref); } catch { return 'decline'; }
  };
  function clearCookies() {
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      const expire = name + '=; Max-Age=0; Path=/; Secure';
      document.cookie = expire;
      document.cookie = expire + '; Domain=' + location.hostname;
    }
  }
  const previous = read();
  if (previous === 'allow') {
    // Remove the persistent cookies left by the old consent banner.
    clearCookies();
    try { localStorage.removeItem(pref); } catch { /* No write access */ }
  }
  if (privateMode || previous === 'decline') {
    status.textContent = zh ? '此浏览器已停用访问统计。' : 'Analytics is off in this browser.';
    status.hidden = false;
    return;
  }

  function disable() {
    window['ga-disable-' + id] = true;
    clearCookies();
    location.reload();
  }
  button.hidden = false;
  button.addEventListener('click', () => {
    try { localStorage.setItem(pref, 'decline'); } catch {
      window['ga-disable-' + id] = true;
      clearCookies();
      status.textContent = zh ? '统计已暂停，但浏览器未能保存偏好。' :
        'Measurement paused. Your browser could not save this preference.';
      status.hidden = false;
      return;
    }
    disable();
  });
  window.addEventListener('storage', e => {
    if (e.key === pref && e.newValue === 'decline') disable();
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted && read() === 'decline') disable();
  });

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });
  // Restrict analytics storage in the EEA, UK and Switzerland.
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE',
             'IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH']
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('js', new Date());
  gtag('config', id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + (zh ? '/zh.html' : '/'),
    page_referrer: '',
    cookie_domain: location.hostname,
    cookie_expires: 0,
    cookie_update: false
  });
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(script);
})();
