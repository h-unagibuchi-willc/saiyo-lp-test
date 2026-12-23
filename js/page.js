(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('[data-r]').forEach(e => io.observe(e));
  // 中身：スクロールの進み具合か、マウスを乗せた項目に合わせて、右の1枚を動かす
  const li = $$('.pg li'), im = $('.dev img'), bar = $('.bar i'), hd = $('.hd'), fx = $('.fx'), hero = $('.hero'), ap = $('.apply'); const pg = $('.pg'); let cur = 0, at = 0, q = false; li.forEach((l, i) => l.addEventListener('pointerenter', () => go(i)));
  const go = i => { cur = i; li.forEach((l, k) => l.classList.toggle('on', k === i)); im.style.transform = `translateY(${-li[i].dataset.y}%)`; bar.style.transform = `scaleY(${(i + 1) / li.length})`; };
  // 主役：浮かんだ部品が、スクロールで1枚に組み上がる
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, cam = $('.cam'), sc = $('.scene'), pl = $$('.pl').map(e => ({ e, i: +e.style.getPropertyValue('--i'), o: +e.style.getPropertyValue('--o'), h: +e.style.getPropertyValue('--h') })), TOT = pl.reduce((a, p) => a + p.h, 0);
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t;
  let mx = 0, my = 0, tx = 0, ty = 0, P = 0, cur3 = -1, t0 = performance.now();
  const draw = now => { const W = sc.offsetWidth, H = innerHeight, small = innerWidth <= 900 && !(H <= 560 && innerWidth > 600), k = W / 390, intro = still ? 1 : 1 - Math.pow(1 - cl((now - t0) / 1500), 4), a = still ? 0 : ez(cl(P / .55)), s = cl((P - .5) / .5), cb = small ? $('.hero .ctas').getBoundingClientRect().bottom - $('.hero__in').getBoundingClientRect().top : 0, gap = (small ? 78 : H * .135) * intro;
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    const f = still ? 0 : Math.sin(now / 1700) * 6, topY = small ? cb + 26 - H : -H * .36, run = small ? 0 : (TOT * k - H * .7) * s * .55;
    cam.style.setProperty('--rx', mix(small ? 56 : 54, 0, a) + my * -5 * (1 - a)); cam.style.setProperty('--rz', mix(small ? -34 : -36, 0, a) + mx * 6 * (1 - a)); cam.style.setProperty('--cy', mix(small ? cb - H + W * 1.34 : H * .1, topY - run, a));
    sc.style.setProperty('--sh', (1 - a).toFixed(3)); sc.style.setProperty('--la', cl((a - .85) / .15).toFixed(2)); sc.style.setProperty('--br', mix(16, 0, a).toFixed(1));
    pl.forEach(p => { const c = 3 - p.i, z = c * gap + f * (p.i % 2 ? 1 : -1) * (1 - a), y0 = -p.h * k / 2; p.e.style.transform = `translate3d(${mix(0, 0, a)}px,${mix(y0, p.o * k, a)}px,${mix(z, 0, a)}px)`; }); };
  const near = () => hero.getBoundingClientRect().bottom > -50; let run = false; const loop = n => { if (!near() || document.hidden) { run = false; return; } draw(n); if (!still) requestAnimationFrame(loop); else run = false; }, wake = () => { if (!run && near()) { run = true; requestAnimationFrame(loop); } };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; } }, { passive: true }); document.addEventListener('visibilitychange', wake);
  // 見本：背景の色ごと入れ替わる舞台
  const st = $('[data-stage]'), scs = $$('.sc'), ds = $$('.dots li'), pin = () => !still && innerWidth >= 900 && innerHeight > 560;
  const stage = () => { const H = innerHeight, r = st.getBoundingClientRect(); if (r.bottom < -H || r.top > 2 * H) return; const on = pin(), u = on ? cl(-r.top / (r.height - H)) * 3 : 0;
    scs.forEach((s, i) => { const b = s.getBoundingClientRect(), v = on ? cl(u - i - .06, 0, .94) / .94 : cl((H - b.top) / (H + b.height)); s.style.setProperty('--in', on && i ? ez(cl((u - i + .28) / .28)).toFixed(4) : 1); if (still) return; const [pc, ph] = $$('.sc__v span', s); $('img', pc).style.transform = `translateY(${-v * Math.max(0, $('img', pc).offsetHeight - pc.offsetHeight) * .62}px)`; $('img', ph).style.transform = `translateY(${-v * Math.max(0, $('img', ph).offsetHeight - ph.offsetHeight) * .5}px)`; s.style.pointerEvents = on ? (Math.min(2, Math.floor(u + .14)) === i ? 'auto' : 'none') : ''; });
    ds.forEach((d, i) => d.classList.toggle('on', Math.min(2, Math.floor(u + .14)) === i)); };
  const jump = () => { const i = scs.findIndex(s => '#' + s.id === location.hash); if (i < 0) return; const r = st.getBoundingClientRect(); scrollTo({ top: scrollY + (pin() ? r.top + (r.height - innerHeight) * (i + .25) / 3 : scs[i].getBoundingClientRect().top - 62), behavior: 'instant' }); };
  addEventListener('load', () => setTimeout(jump, 60)); addEventListener('hashchange', jump);
  const upd = () => { q = false; const H = innerHeight, hr = hero.getBoundingClientRect(); P = still ? 0 : cl(-hr.top / (hr.height - H)); wake(); stage(); hd.classList.toggle('on', hr.bottom < 76); fx.classList.toggle('on', hr.bottom < H * .5 && ap.getBoundingClientRect().top > H * .8);
    if (innerWidth >= 900) { const r = pg.getBoundingClientRect(), b = Math.min(li.length - 1, Math.floor(cl((H * .55 - r.top) / (H * .75)) * li.length)); if (b !== at) { at = b; go(b); } } };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener('resize', upd); go(0); upd();
  const mb = $('.mb'), dr = $('.dr'), menu = v => { mb.setAttribute('aria-expanded', v); dr.hidden = !v; document.body.style.overflow = v ? 'hidden' : ''; };
  mb.addEventListener('click', () => menu(dr.hidden)); $$('a', dr).forEach(a => a.addEventListener('click', () => menu(false))); addEventListener('keydown', e => { if (e.key === 'Escape' && !dr.hidden) { menu(false); mb.focus(); } }); matchMedia('(min-width:1061px)').addEventListener('change', () => menu(false));
  // 撮影の有無：料金と申し込みを連動
  const sync = v => { $$('[name=ps],[name=shoot]').forEach(r => { r.checked = r.value === v; }); const y = $('[data-yen]'), t = v === '1' ? '20' : '10'; if (y.textContent !== t) { y.textContent = t; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) y.animate([{ transform: 'translateY(.22em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); } };
  $$('[name=ps],[name=shoot]').forEach(r => r.addEventListener('change', () => sync(r.value)));
  // 申し込みと相談の切り替え。見本ページの帯からは ?want=1 で来る
  const want = v => { $$('[name=want]').forEach(r => { r.checked = r.value === v; }); $$('[data-w]').forEach(e => { e.hidden = e.dataset.w !== v; }); $('[data-send]').textContent = v === '1' ? '相談を送る' : '申し込む'; };
  $$('[name=want]').forEach(r => r.addEventListener('change', () => want(r.value))); $$('a[href="#apply"]').forEach(a => a.addEventListener('click', () => want(a.dataset.want || '0'))); if (new URLSearchParams(location.search).get('want') === '1') want('1');
  // 見本ページの帯から来たとき：画像の読み込みで位置がずれるので、触られるまでの間だけフォームに合わせ直す
  if (location.hash === '#apply') { let stop = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { stop = true; }, { once: true, passive: true })); const t0 = performance.now(), fit = () => { if (stop || performance.now() - t0 > 4000) return; if (Math.abs(ap.getBoundingClientRect().top - 62) > 24) scrollTo({ top: scrollY + ap.getBoundingClientRect().top - 62, behavior: 'instant' }); setTimeout(fit, 150); }; fit(); }
  // 申し込みの期日：過ぎたら次の期日に替わり、その後は消える
  const day = new Date(Date.now() + 324e5).toISOString().slice(0, 10); $$('[data-until]').forEach(e => { e.hidden = day > e.dataset.until || day < (e.dataset.from || ''); });
  const form = $('[data-form]'), msg = $('.msg'), chk = i => { const c = i.type === 'checkbox', bad = c ? !i.checked : !i.value.trim(), mail = !bad && i.type === 'email' && !i.validity.valid, p = i.closest('.f'); let e = $('.er', p);
    if (!bad && !mail) { e && e.remove(); i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); return true; }
    if (!e) { e = document.createElement('span'); e.className = 'er'; e.id = 'er-' + i.name; p.append(e); } e.textContent = c ? '同意が必要です。' : mail ? 'メールアドレスに間違いがないか、ご確認ください。' : '入力してください。'; i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', e.id); return false; };
  $$('[required]', form).forEach(i => i.addEventListener(i.type === 'checkbox' ? 'change' : 'blur', () => i.hasAttribute('aria-invalid') && chk(i)));
  form.addEventListener('submit', async e => { e.preventDefault(); const bad = $$('[required]', form).filter(i => !chk(i)); if (bad.length) { bad[0].focus(); return; }
    if (!form.dataset.endpoint) { msg.textContent = 'このフォームは準備中です。入力内容は送信されていません。'; return; }
    if (form.dataset.busy) return; form.dataset.busy = 1; msg.textContent = '送信しています。'; try { const r = await fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }); if (!r.ok) throw 0; const talk = $('[name=want]:checked').value === '1'; window.track && track('generate_lead', { want: talk ? '相談' : '申し込み', shoot: $('[name=shoot]:checked').value === '1' ? '撮影あり' : '撮影なし' }); form.reset(); sync('0'); want(talk ? '1' : '0'); msg.textContent = (talk ? 'ご相談' : 'お申し込み') + 'を受け付けました。2営業日以内に、メールでご連絡します。'; } catch { msg.textContent = '送信できませんでした。時間をおいて、もう一度お試しください。'; } delete form.dataset.busy; });
})();
