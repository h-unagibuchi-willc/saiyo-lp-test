/* 見本板金：一枚の板が、切られ、曲がり、つながって箱になる */
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sg = (p, a, b) => { const t = cl((p - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
if (window.LP && LP.gl()) { LP.on(); import(CDN).then(start).catch(() => LP.off()); }
function start(T) {
  const W = 3.3, H = 2.3, D = 1.05, L = .27, t = .045, LIME = 0xc6ff3d, ADD = { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true, depthWrite: false, toneMapped: false };
  // 磨いた板の質感
  const brush = () => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#a0a0a0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const v = 130 + Math.random() * 90 | 0; g.fillStyle = `rgba(${v},${v},${v},.2)`; g.fillRect(Math.random() * 512 - 80, Math.random() * 512, 60 + Math.random() * 360, .6); } const x = new T.CanvasTexture(c); x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(.42, .42); x.anisotropy = 8; return x; };
  const env = r => { const s = new T.Scene(), box = (c, i, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); }; s.background = new T.Color(0x3a444c);
    box(0xffffff, 9, 0, 7, -2, 9, .2, 1.6); box(0xdfeaff, 6, -7, 3, 2, .2, 5, 2.4); box(0xffffff, 5, 6, 5, 4, 2, .2, 5); box(LIME, 1.6, 8, 0, -4, .2, 3, 3); box(0xc4d3e2, 2.3, 2, 2, 9, 13, 5, .2); box(0xaebccb, 1.7, -8, 0, 4, .2, 5, 9); box(0xd6e2ee, 1.9, 8, 1, 4, .2, 4, 4); box(0x2a3239, 1, 0, -6, 0, 20, .2, 20); return new T.PMREMGenerator(r).fromScene(s, .035).texture; };
  const rr = (P, x, y, w, h, r) => { P.moveTo(x + r, y); P.lineTo(x + w - r, y); P.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); P.lineTo(x + w, y + h - r); P.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); P.lineTo(x + r, y + h); P.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); P.lineTo(x, y + r); P.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return P; };
  function make(cv, wide) {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    const S = new T.Scene(), C = new T.PerspectiveCamera(30, 1, .1, 80), tex = brush(); S.environment = env(R);
    const steel = new T.MeshPhysicalMaterial({ color: 0xd4dade, metalness: 1, roughness: .42, roughnessMap: tex, bumpMap: tex, bumpScale: .12, side: T.DoubleSide, clearcoat: .15 }), scrap = steel.clone(), paint = new T.MeshPhysicalMaterial({ color: 0x9be00a, metalness: 0, roughness: .55, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .55, side: T.DoubleSide });
    scrap.transparent = true; scrap.color.set(0x9aa3aa);
    const ex = (sh, m) => new T.Mesh(new T.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 14 }), m);
    const root = new T.Group(), sheet = new T.Group(); sheet.rotation.x = -Math.PI / 2; root.add(sheet); S.add(root);
    // 底
    const bs = rr(new T.Shape(), -W / 2, -H / 2, W, H, .001); [-1.05, 1.05].forEach(x => { [-.72, .72].forEach(y => { const h = new T.Path(); h.absarc(x, y, .075, 0, 7); bs.holes.push(h); }); }); for (let i = 0; i < 7; i++) bs.holes.push(rr(new T.Path(), -.66 + i * .2, -.42, .09, .84, .044)); sheet.add(ex(bs, steel));
    // 4つの側面と、折り返し
    const walls = [], lips = [], side = (w, off, rz, x, y, kind) => { const o = new T.Group(); o.position.set(x, y, 0); o.rotation.z = rz; const f = new T.Group(); o.add(f); sheet.add(o); const a = w / 2 - .012, s = new T.Shape([[-a, 0], [a, 0], [a, D], [-a, D]].map(q => new T.Vector2(...q)));
      if (kind === 1) for (let i = 0; i < 5; i++) s.holes.push(rr(new T.Path(), -1.1, .24 + i * .13, 1.0, .055, .026)); if (kind === 2) [[.9, .5, .2], [.42, .5, .12], [-.9, .5, .09], [-.62, .5, .09]].forEach(q => { const h = new T.Path(); h.absarc(q[0], q[1], q[2], 0, 7); s.holes.push(h); }); if (kind === 3) s.holes.push(rr(new T.Path(), -.42, .36, .84, .3, .15));
      f.add(ex(s, steel)); const g = new T.Group(); g.position.y = D; f.add(g); g.add(ex(new T.Shape([[-a, 0], [a, 0], [a - L, L], [-a + L, L]].map(q => new T.Vector2(...q))), steel)); walls.push(f); lips.push(g); };
    side(W, 0, 0, 0, H / 2, 1); side(W, 0, Math.PI, 0, -H / 2, 2); side(H, 0, -Math.PI / 2, W / 2, 0, 3); side(H, 0, Math.PI / 2, -W / 2, 0, 3);
    // 切り取る線（展開図の外まわり）
    const a = W / 2, b = H / 2, o = D + L, pt = [[-a, b], [-a, b + D], [-a + L, b + o], [a - L, b + o], [a, b + D], [a, b], [a + D, b], [a + o, b - L], [a + o, -b + L], [a + D, -b], [a, -b], [a, -b - D], [a - L, -b - o], [-a + L, -b - o], [-a, -b - D], [-a, -b], [-a - D, -b], [-a - o, -b + L], [-a - o, b - L], [-a - D, b]].map(q => new T.Vector3(q[0], q[1], t + .012));
    const path = new T.CurvePath(); pt.forEach((q, i) => path.add(new T.LineCurve3(q, pt[(i + 1) % pt.length]))); const N = 620, cut = new T.Mesh(new T.TubeGeometry(path, N, .017, 6, true), new T.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, toneMapped: false })); sheet.add(cut);
    const sw = a + o + .42, sh = b + o + .42, os = rr(new T.Shape(), -sw, -sh, sw * 2, sh * 2, .02); os.holes.push(new T.Path(pt.map(q => new T.Vector2(q.x, q.y)))); const off = ex(os, scrap); sheet.add(off);
    // 溶接の線
    const seams = [[a, b], [-a, b], [-a, -b], [a, -b]].map(q => { const m = new T.Mesh(new T.CylinderGeometry(.017, .017, D, 10), new T.MeshBasicMaterial({ color: 0x9fc4ff, toneMapped: false })); m.geometry.translate(0, D / 2, 0); m.rotation.x = Math.PI / 2; m.position.set(q[0] * .997, q[1] * .996, .02); sheet.add(m); return m; });
    // 扉
    const door = new T.Group(), dm = ex((() => { const s = rr(new T.Shape(), 0, -H / 2 + .02, W - .02, H - .04, .05); s.holes.push(rr(new T.Path(), W - .5, -.3, .13, .6, .06)); return s; })(), paint); door.add(dm); const plate = ex(rr(new T.Shape(), .34, .52, .95, .3, .02), steel); plate.position.z = t; door.add(plate); door.position.set(-W / 2 + .01, 0, D + t); sheet.add(door);
    // 光と火花
    const hot = new T.PointLight(0xff8a3a, 0, 7, 1.6), dot = new T.Mesh(new T.SphereGeometry(.05, 12, 12), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); sheet.add(hot, dot); const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(3, 7, 4); S.add(key);
    const gl = document.createElement('canvas'); gl.width = gl.height = 128; { const g = gl.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.25, '#ffffff99'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(gl), color: 0xff8a3a, ...ADD, depthTest: false })); sheet.add(halo);
    const M = 260, pos = new Float32Array(M * 6), col = new Float32Array(M * 6), sp = Array.from({ length: M }, () => ({ l: 0, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0 })), sg3 = new T.BufferGeometry(); sg3.setAttribute('position', new T.BufferAttribute(pos, 3)); sg3.setAttribute('color', new T.BufferAttribute(col, 3)); const spark = new T.LineSegments(sg3, new T.LineBasicMaterial({ vertexColors: true, ...ADD })); spark.frustumCulled = false; sheet.add(spark);
    let last = 0, rw = 0, rh = 0; const v = new T.Vector3();
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w === rw && h === rh || !w) return; rw = w; rh = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.75)); R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); };
    return (p, now, m = [0, 0], spin = 0, turn = 0) => { size(); const dt = Math.min(.04, (now - last) / 1000 || 0); last = now;
      const c = cl((p - .02) / .3), cutting = c > 0 && c < 1; cut.geometry.setDrawRange(0, Math.floor(N * c) * 36); cut.material.opacity = 1 - sg(p, .34, .44); cut.visible = cut.material.opacity > .01; cut.material.color.set(0xff7a2a).lerp(new T.Color(0x552211), sg(p, .32, .42));
      off.position.z = -sg(p, .32, .46) * 3.4; scrap.opacity = 1 - sg(p, .36, .46); off.visible = scrap.opacity > .01;
      lips.forEach((g, i) => { g.rotation.x = Math.PI / 2 * sg(p, .42 + i * .015, .5 + i * .015); }); walls.forEach((g, i) => { const k = i < 2 ? 0 : 1, q = sg(p, .5 + k * .08 + (i % 2) * .02, .6 + k * .08 + (i % 2) * .02); g.rotation.x = Math.PI / 2 * q; });
      const s4 = cl((p - .7) / .17) * 4; seams.forEach((x, i) => { const q = cl(s4 - i); x.visible = q > 0 && p < .999 || p >= .999; x.scale.y = Math.max(.001, q); x.material.color.set(0xeaf3ff).lerp(new T.Color(0x8b959c), Math.max(sg(s4, i + .9, i + 1.9), sg(p, .87, .94))); });
      const welding = s4 > 0 && s4 < 4, live = cutting || welding; if (cutting) path.getPointAt(c, v); else if (welding) { const i = Math.floor(s4), q = [[a, b], [-a, b], [-a, -b], [a, -b]][i]; v.set(q[0], q[1], (s4 - i) * D); }
      const fl = live ? .7 + Math.random() * .5 : 0, hue = welding ? 0x8fb8ff : 0xff8a3a; hot.color.set(hue); hot.intensity = fl * (welding ? 26 : 16); hot.position.copy(v); hot.position.z += .25; dot.visible = halo.visible = live; dot.position.copy(v); halo.position.copy(v); halo.material.color.set(hue); halo.scale.setScalar((welding ? 1.7 : .9) * (.8 + fl * .4));
      let born = live ? (welding ? 9 : 7) : 0; sp.forEach((s, i) => { if (s.l <= 0 && born > 0) { born--; const an = Math.random() * 6.28, f = .5 + Math.random() * 2.4; s.l = .35 + Math.random() * .6; s.x = v.x; s.y = v.y; s.z = v.z; s.u = Math.cos(an) * f; s.v = Math.sin(an) * f; s.w = 1 + Math.random() * 3; } const j = i * 6; if (s.l > 0) { s.l -= dt; s.w -= 7 * dt; s.x += s.u * dt; s.y += s.v * dt; s.z += s.w * dt; if (s.z < .05 && p < .4) { s.z = .05; s.w *= -.35; } const e = cl(s.l * 2.2); pos.set([s.x, s.y, s.z, s.x - s.u * .035, s.y - s.v * .035, s.z - s.w * .035], j); col.set([e, e * (welding ? .85 : .6), e * (welding ? 1 : .22), e * .5, e * .2, welding ? e * .5 : 0], j); } else { col.fill(0, j, j + 6); pos.fill(-99, j, j + 6); } }); sg3.attributes.position.needsUpdate = sg3.attributes.color.needsUpdate = true;
      const d = sg(p, .87, .995); door.visible = d > 0; door.rotation.y = -Math.PI * .92 * (1 - d); paint.transparent = d < .3; paint.opacity = cl(d * 4); 
      // 視点
      const k1 = sg(p, .3, .56), k2 = sg(p, .84, 1), nar = innerWidth < 900, far = (C.aspect < .9 ? mix(24, 18.4, k1) * Math.max(1, .5 / C.aspect) : mix(wide === 'hero' ? 12.6 : 14.4, 10.4, k1)) * mix(1, 1.03, k2), el = mix(mix(1.02, .62, k1), .5, k2), az = mix(mix(-.35, .55, k1), .95, k2) + spin + m[0] * .35;
      root.position.y = -.35 * k1; C.position.set(Math.sin(az) * Math.cos(el) * far, Math.sin(el + m[1] * .12) * far, Math.cos(az) * Math.cos(el) * far); C.lookAt(0, 0, 0); root.rotation.z = turn;
      const sx = wide === 'hero' ? (nar ? 0 : -.2) : nar ? 0 : -.2, sy = nar ? (wide === 'hero' ? 0 : .17) : 0; C.setViewOffset(rw, rh, sx * rw, sy * rh, rw, rh); R.render(S, C); };
  }
  let m = [0, 0], tm = [0, 0]; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tm = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; }, { passive: true });
  // 仕事内容：切る・曲げる・つなぐ
  const st = document.querySelector('[data-stage]'), li = [...st.querySelectorAll('.steps>li')]; let wk; LP.stage(st, (p, n) => { m = m.map((x, i) => x + (tm[i] - x) * .05); wk = wk || make(st.querySelector('canvas'), 'work'); wk(p, n, m); const i = p < .37 ? 0 : p < .69 ? 1 : 2; li.forEach((l, k) => { l.classList.toggle('on', k === i); l.classList.toggle('was', k < i); }); });
}

// 最初の画面：溶接の光っている所から、火花を飛ばす
if (window.LP && !LP.still) sparks();
function sparks() {
  const fv = document.querySelector('.fv'), cv = fv.querySelector('.fv__c3'), im = fv.querySelector('.fv__m img'), g = cv.getContext('2d'); if (!g) return; cv.style.display = 'block';
  const U = .8, V = .8, S = Array.from({ length: 150 }, () => ({ l: 0 })); let run = false, last = 0, w = 0, h = 0, d = 1, gx = 0, gy = 0, k = 1, fl = .6;
  const fit = () => { w = cv.clientWidth; h = cv.clientHeight; d = Math.min(devicePixelRatio || 1, 1.5); cv.width = w * d; cv.height = h * d; const iw = Math.max(w, h * 1.5), ih = iw / 1.5, [px, py] = getComputedStyle(im).objectPosition.split(' ').map(parseFloat); gx = (w - iw) * px / 100 + U * iw; gy = (h - ih) * py / 100 + V * ih; k = iw / 1000; };
  const loop = n => { if (fv.getBoundingClientRect().bottom < 0 || document.hidden) { run = false; return; } const t = Math.min(.04, (n - last) / 1000 || .016); last = n; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
    fl += (.45 + Math.random() * .55 - fl) * .35; const R = 190 * k * (.8 + fl * .4), q = g.createRadialGradient(gx, gy, 0, gx, gy, R); q.addColorStop(0, `rgba(214,236,255,${fl * .75})`); q.addColorStop(.3, `rgba(120,190,255,${fl * .26})`); q.addColorStop(1, 'rgba(60,130,255,0)'); g.fillStyle = q; g.fillRect(gx - R, gy - R, R * 2, R * 2);
    let b = Math.random() < .12 ? 9 : 2; g.lineCap = 'round';
    S.forEach(s => { if (s.l <= 0) { if (b-- <= 0) return; const a = -Math.PI * (.04 + Math.random() * .92), v = (160 + Math.random() * 620) * k; s.l = s.m = .45 + Math.random() * .9; s.x = gx; s.y = gy; s.u = Math.cos(a) * v; s.v = Math.sin(a) * v; s.z = (.7 + Math.random() * 1.7) * Math.max(.8, k); } s.l -= t; s.v += 900 * k * t; s.x += s.u * t; s.y += s.v * t; const e = Math.max(0, s.l / s.m); g.strokeStyle = `rgba(255,${120 + e * 125 | 0},${40 + e * e * 170 | 0},${Math.min(1, e * 1.8)})`; g.lineWidth = s.z; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.u * .026, s.y - s.v * .026); g.stroke(); });
    requestAnimationFrame(loop); }, wake = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } };
  fit(); addEventListener('resize', fit); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake); wake();
}
