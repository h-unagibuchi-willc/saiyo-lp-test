/* 見本運輸：最初の画面は、トラックの後ろへ街の光を流す。大きな写真の帯は、運転席から見た道を走っているように動かす。1日の流れは、時刻ごとの写真をめくる */
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sg = (p, a, b) => { const t = cl((p - a) / (b - a)); return t * t * (3 - 2 * t); };
if (window.LP && !LP.still) { LP.on(); day(); light(); try { road(); } catch (e) { /* 描けないときは写真のまま */ } }

function light() { // 手前を流れる光の筋
  const fv = document.querySelector('.fv'), cv = fv.querySelector('.fv__3'), c = cv.getContext('2d'); let w = 0, h = 0, run = false, last = 0; const S = [], R = Math.random;
  const put = (s, first) => { const near = R(); s.v = 1.1 + near * 2.1; s.l = .12 + R() * .3; s.x = first ? R() * 1.6 : 1 + R() * .7; s.y = R() < .6 ? .04 + R() * .3 : .8 + R() * .18; s.b = .8 + near * 2.2; s.a = .12 + R() * .42; s.c = R() < .62 ? '255,190,96' : R() < .5 ? '255,112,40' : '205,226,255'; return s; };
  for (let i = 0; i < 26; i++) S.push(put({}, true));
  const loop = n => { if (fv.getBoundingClientRect().bottom < 0 || document.hidden) { run = false; fv.classList.add('tm'); return; } const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; const d = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d); if (W !== w || H !== h) { cv.width = w = W; cv.height = h = H; }
    c.clearRect(0, 0, w, h); const m = innerWidth <= 800; for (const s of S) { s.x -= s.v * dt; if (s.x + s.l < 0) put(s); const x = s.x * w, y = (m ? s.y * .62 : s.y) * h, l = s.l * w, g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, `rgba(${s.c},${s.a})`); g.addColorStop(.12, `rgba(${s.c},${s.a})`); g.addColorStop(1, `rgba(${s.c},0)`); c.fillStyle = g; c.fillRect(x, y, l, s.b * d); } requestAnimationFrame(loop); };
  const kick = () => { if (!run) { run = true; fv.classList.remove('tm'); last = performance.now(); requestAnimationFrame(loop); } }; kick(); addEventListener('scroll', () => { if (fv.getBoundingClientRect().bottom > 0) kick(); }, { passive: true }); document.addEventListener('visibilitychange', kick);
}

function road() {
  const fv = document.querySelector('.band'), cv = fv.querySelector('.band__c'), g = cv.getContext('webgl', { antialias: false }); if (!g) return;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
  const P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
  // 遠くの一点から手前へ、距離に合わせて画素を流す。空は動かさない
  g.attachShader(P, sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D m;uniform vec2 vp,an,sp;uniform float t,dk,sd;
  vec3 pic(vec2 d,float r,float s){return texture2D(m,vp+d/(1.+r*s)).rgb;}
  void main(){vec2 d=(v-an)*sp;vec2 e=d*vec2(1.5,1.);float r=length(e);float up=-e.y/(abs(e.x)+.0001);float f=e.y>0.?1.:1.-smoothstep(.12,.62,up);float k=.95*f,a=fract(t),b=fract(t+.5),w=1.-abs(2.*a-1.);
  vec3 c=vec3(0.);for(int i=0;i<9;i++){float j=(float(i)-4.)*.02*sd;c+=mix(pic(d,r,k*(1.-b+j)),pic(d,r,k*(1.-a+j)),w);}c/=9.;
  float l=dot(c,vec3(.3,.59,.11));vec3 q=mix(c,vec3(l),.18);vec3 warm=q*vec3(1.13,.94,.76);float sky=smoothstep(.1,-.25,e.y);warm+=vec3(1.,.56,.24)*exp(-length(e*vec2(.8,1.5))*2.6)*.5;warm=mix(warm,warm*vec3(1.05,.86,.78),sky);
  c=mix(q,warm,dk);c*=1.-.34*dk*smoothstep(.1,1.,r);c*=.96;gl_FragColor=vec4(c,1.);}`));
  g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'a'); const la = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(la); g.vertexAttribPointer(la, 2, g.FLOAT, false, 0, 0);
  const U = n => g.getUniformLocation(P, n), u = { vp: U('vp'), an: U('an'), sp: U('sp'), t: U('t'), dk: U('dk'), sd: U('sd') }, VP = [.53, .525];
  let run = false, last = 0, t = 0, q = 0, mx = 0, tx = 0, t0 = 0;
  const loop = n => { const bx = fv.getBoundingClientRect(); if (bx.bottom < 0 || bx.top > innerHeight || document.hidden) { run = false; return; } const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; t0 = t0 || n;
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; g.viewport(0, 0, W, H); }
    q += (cl(1 - bx.top / innerHeight) - q) * .1; mx += (tx - mx) * .05; const sd = .55 + .45 * sg((n - t0) / 1000, 0, 2.4) + q * .7; t += dt * .62 * sd;
    const nar = innerWidth <= 800, ax = .5, ay = nar ? .42 : .46, A = w / h, z = (nar ? 1.04 : 1.3); let sx, sy; if (A > 1.5) { sx = 1 / z; sy = 1.5 / A / z; } else { sy = 1 / z; sx = A / 1.5 / z; }
    const fit = (v, a, s) => { const o = v - a * s; return a + (o < 0 ? o / s : o + s > 1 ? (o + s - 1) / s : 0); };
    g.uniform2f(u.vp, VP[0], VP[1]); g.uniform2f(u.an, fit(VP[0], ax + mx * -.012, sx), fit(VP[1], ay, sy)); g.uniform2f(u.sp, sx, sy); g.uniform1f(u.t, t); g.uniform1f(u.sd, sd); g.uniform1f(u.dk, .5 + .5 * sg(q, 0, .8)); g.drawArrays(g.TRIANGLES, 0, 3); requestAnimationFrame(loop); };
  const kick = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } };
  const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(x => g.texParameteri(g.TEXTURE_2D, ...x)); kick(); fv.classList.add('rdy'); ['scroll', 'resize'].forEach(x => addEventListener(x, kick, { passive: true })); document.addEventListener('visibilitychange', kick); };
  im.src = 'https://images.unsplash.com/photo-1785641891271-2b371ebceec0?auto=format&fit=crop&q=76&w=' + (innerWidth <= 800 ? 1500 : 2048) + '&h=' + (innerWidth <= 800 ? 1000 : 1365);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tx = e.clientX / innerWidth - .5; }, { passive: true });
}

function day() {
  const st = document.querySelector('[data-stage]'), im = [...st.querySelectorAll('.scn img')], li = [...st.querySelectorAll('[data-day] li')], ck = st.querySelector('.clk b'), TM = li.map(l => { const [h, m] = l.querySelector('time').textContent.split(':'); return h * 60 + +m; }), N = li.length;
  let cur = -1; LP.stage(st, p => { const x = p * (N - .25), i = Math.min(N - 1, Math.floor(x)), f = x - i, k = i < N - 1 ? sg(f, .72, 1) : 0, now = k > .5 ? i + 1 : i;
    im.forEach((e, j) => { const on = j === i || (j === i + 1 && k > 0); e.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; e.style.zIndex = j; e.style.clipPath = j === i ? 'none' : `inset(0 0 0 ${((1 - k) * 100).toFixed(2)}%)`; e.style.transform = `scale(${(1.14 - cl((x - j + .3) / 1.3) * .12).toFixed(4)}) translateX(${j === i ? (-k * 7).toFixed(2) : ((1 - k) * 9).toFixed(2)}%)`; });
    const m = Math.round(TM[i] + (k ? (TM[i + 1] - TM[i]) * k : 0)); ck.textContent = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    if (now !== cur || (k > .15 && k < .85)) { cur = now; li.forEach((l, j) => l.classList.toggle('now', j === now && !(k > .15 && k < .85))); } else if (!li[now].classList.contains('now')) li[now].classList.add('now'); }, .11);
}
