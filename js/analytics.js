/* 計測（GA4・Clarity）。公開先のドメインで開いたときだけ動く。番号が空なら何も読み込まない */
(() => {
  const GA = 'G-K30F9XS0Y3', CLARITY = 'zwwzs0e4gw';
  const on = location.hostname === 'saiyo-lp.willc.co.jp', add = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
  window.dataLayer = window.dataLayer || []; function gtag() { dataLayer.push(arguments); }
  window.track = (name, p = {}) => { if (!on) return; if (GA) gtag('event', name, p); if (CLARITY && window.clarity) clarity('event', name); };
  if (!on) return;
  if (GA) { gtag('js', new Date()); gtag('config', GA); add('https://www.googletagmanager.com/gtag/js?id=' + GA); }
  if (CLARITY) { window.clarity = window.clarity || function () { (clarity.q = clarity.q || []).push(arguments); }; add('https://www.clarity.ms/tag/' + CLARITY); }
  // 販売ページ：申し込みボタン、見本を開くボタン、フォームの書き始め
  addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href'), w = a.closest('section[id],header,footer,.fx,.dr'), place = w ? w.id || w.className.split(' ')[0] || w.tagName.toLowerCase() : 'page';
    if (/#apply$/.test(h)) track('cta_click', { place: a.closest('.ad') ? 'sample_' + location.pathname.split('/')[2] : place, want: a.dataset.want === '1' || /want=1/.test(h) ? '相談' : '申し込み' }); else if (/^samples\//.test(h)) track('sample_open', { sample: h.split('/')[1] }); });
  const f = document.querySelector('[data-form][data-endpoint]'); f && f.addEventListener('focusin', () => track('apply_start'), { once: true });
})();
