gsap.registerPlugin(ScrollTrigger);

/* ---------- Scroll progress bar ---------- */
const fill = document.getElementById('progressFill');
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { fill.style.width = (s.progress * 100) + '%'; } });

/* ---------- Generic reveal-on-scroll ---------- */
gsap.utils.toArray('.reveal').forEach((el) => {
  gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
});

/* ---------- Ghost watermark parallax ---------- */
gsap.utils.toArray('.ghost').forEach((g) => {
  gsap.fromTo(g, { yPercent: 18 }, {
    yPercent: -18, ease: 'none',
    scrollTrigger: { trigger: g.closest('.scene'), start: 'top bottom', end: 'bottom top', scrub: true }
  });
});

/* ---------- Chapter dots ---------- */
(function buildDots() {
  const labels = { s0:'Meet', s1:'The mess', s2:'The fix', s3:'Connected', s4:'In action', s5:'The gap', s6:'The AI', s7:'Adapts', s8:'On demand', s9:'The reveal', s10:'Me' };
  const nav = document.getElementById('dots');
  gsap.utils.toArray('.scene').forEach((sec) => {
    const b = document.createElement('button');
    const sp = document.createElement('span'); sp.textContent = labels[sec.id] || sec.id; b.appendChild(sp);
    b.addEventListener('click', () => sec.scrollIntoView({ behavior: 'smooth' }));
    nav.appendChild(b);
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: (self) => { b.classList.toggle('active', self.isActive); } });
  });
})();

/* ---------- Scene 3: 2D hub (fallback) ---------- */
function buildHub2D() {
  const hub = document.getElementById('hub');
  const core = hub.querySelector('.hub-core');
  const nodes = gsap.utils.toArray('.hub-node');
  const svg = document.getElementById('hubLines');
  const cx = 300, cy = 300, R = 215;
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  ring.setAttribute('cx', cx); ring.setAttribute('cy', cy); ring.setAttribute('r', R);
  svg.appendChild(ring);
  const placed = nodes.map((node, i) => {
    const ang = (-90 + i * (360 / nodes.length)) * Math.PI / 180;
    const x = Math.cos(ang) * R, y = Math.sin(ang) * R;
    const pxScale = hub.clientWidth / 600;
    gsap.set(node, { x: x * pxScale, y: y * pxScale });
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', cx); line.setAttribute('y1', cy); line.setAttribute('x2', cx + x); line.setAttribute('y2', cy + y);
    svg.appendChild(line);
    return { node, line };
  });
  gsap.set(nodes, { scale: 0, opacity: 0 });
  gsap.set(core, { scale: 0, opacity: 0 });
  gsap.timeline({ scrollTrigger: { trigger: '#s3', start: 'top 55%' } })
    .to(core, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' })
    .to(nodes, { scale: 1, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'back.out(1.7)' }, '-=0.2')
    .to(placed.map(p => p.line), { opacity: 0.55, duration: 0.5, stagger: 0.08 }, '-=0.4')
    .to(placed.map(p => p.line), { opacity: 0.85, duration: 1.4, stagger: { each: 0.2, repeat: -1, yoyo: true }, ease: 'sine.inOut' });
}

/* ---------- Scene 3: 3D hub (Three.js) ---------- */
function initHub3D() {
  const mount = document.getElementById('hub3d');
  if (!mount || !window.THREE) return false;
  try {
    const test = document.createElement('canvas');
    if (!(window.WebGLRenderingContext && (test.getContext('webgl') || test.getContext('experimental-webgl')))) return false;
  } catch (e) { return false; }

  const TEAL = 0x0E7A6B, TEAL_SOFT = 0x4FB3A1, CORAL = 0xE8643C;
  const R = 1.7, N = 5;
  const labels = ['Sales', 'Stock', 'Finance', 'People', 'Operations'];

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function makeLabel(text) {
    const c = document.createElement('canvas'); const w = 384, h = 168; c.width = w; c.height = h;
    const ctx = c.getContext('2d'); ctx.font = '600 58px "Sofia Sans", Arial, sans-serif';
    const tw = ctx.measureText(text).width; const ph = 100, pw = Math.min(w - 12, tw + 88);
    const x = (w - pw) / 2, y = (h - ph) / 2, r = ph / 2;
    ctx.shadowColor = 'rgba(20,20,19,0.20)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 7;
    ctx.fillStyle = '#ffffff'; roundRect(ctx, x, y, pw, ph, r); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#E0DBD3'; ctx.lineWidth = 2; roundRect(ctx, x, y, pw, ph, r); ctx.stroke();
    ctx.fillStyle = '#141413'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '600 58px "Sofia Sans", Arial, sans-serif'; ctx.fillText(text, w / 2, h / 2 + 3);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    spr.scale.set(0.98, 0.43, 1); return spr;
  }
  function makeGlow(stops) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const ctx = c.getContext('2d'); const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(s => g.addColorStop(s[0], s[1]));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  }

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return false; }
  const size = mount.clientWidth || 480;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(size, size);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 5.8);
  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  const key = new THREE.PointLight(0xffffff, 0.65); key.position.set(3, 4, 5); scene.add(key);

  const hubGroup = new THREE.Group(); hubGroup.rotation.x = -0.42; scene.add(hubGroup);

  /* core */
  const coreGroup = new THREE.Group(); hubGroup.add(coreGroup);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 48),
    new THREE.MeshStandardMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.15 }));
  coreGroup.add(core);
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.66, 1),
    new THREE.MeshBasicMaterial({ color: TEAL_SOFT, wireframe: true, transparent: true, opacity: 0.35 }));
  coreGroup.add(wire);
  const glowTex = makeGlow([[0, 'rgba(70,200,178,0.85)'], [0.4, 'rgba(14,122,107,0.30)'], [1, 'rgba(14,122,107,0)']]);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(3.4, 3.4, 1); coreGroup.add(glow);

  /* dashed orbital ring */
  const curve = new THREE.EllipseCurve(0, 0, R, R, 0, Math.PI * 2);
  const ringPts = curve.getPoints(160).map(p => new THREE.Vector3(p.x, p.y, 0));
  const ringLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPts),
    new THREE.LineDashedMaterial({ color: CORAL, transparent: true, opacity: 0, dashSize: 0.12, gapSize: 0.15 }));
  ringLine.computeLineDistances(); hubGroup.add(ringLine);

  /* nodes + connectors */
  const nodeGeo = new THREE.SphereGeometry(0.17, 28, 28);
  const nodeMeshes = []; const nodePos = [];
  const linePos = new Float32Array(N * 2 * 3);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * R, py = Math.sin(a) * R;
    nodePos.push(new THREE.Vector3(px, py, 0));
    const g = new THREE.Group(); g.position.set(px, py, 0);
    const m = new THREE.Mesh(nodeGeo, new THREE.MeshStandardMaterial({ color: TEAL_SOFT, emissive: TEAL, emissiveIntensity: 0.25, roughness: 0.4, metalness: 0.1 }));
    g.add(m);
    const lbl = makeLabel(labels[i]); lbl.position.set(0, 0.44, 0); g.add(lbl);
    hubGroup.add(g); nodeMeshes.push(m);
    linePos[i * 6 + 3] = px; linePos[i * 6 + 4] = py; linePos[i * 6 + 5] = 0;
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: CORAL, transparent: true, opacity: 0 });
  hubGroup.add(new THREE.LineSegments(lineGeo, lineMat));

  /* data packets — info flowing department -> core -> department */
  const packetTex = makeGlow([[0, 'rgba(120,230,205,0.95)'], [0.5, 'rgba(14,122,107,0.5)'], [1, 'rgba(14,122,107,0)']]);
  const packets = [];
  for (let i = 0; i < 6; i++) {
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: packetTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    spr.scale.set(0.24, 0.24, 1); hubGroup.add(spr);
    let a = Math.floor(Math.random() * N), b = Math.floor(Math.random() * N); if (b === a) b = (b + 1) % N;
    packets.push({ spr, a, b, t: Math.random(), speed: 0.18 + Math.random() * 0.16 });
  }

  /* entrance on scroll */
  coreGroup.scale.setScalar(0);
  nodeMeshes.forEach(m => m.scale.setScalar(0));
  gsap.timeline({ scrollTrigger: { trigger: '#s3', start: 'top 60%' } })
    .to(coreGroup.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'back.out(1.5)' })
    .to(nodeMeshes.map(m => m.scale), { x: 1, y: 1, z: 1, duration: 0.6, stagger: 0.1, ease: 'back.out(1.8)' }, '-=0.3')
    .to(lineMat, { opacity: 0.5, duration: 0.6 }, '-=0.3')
    .to(ringLine.material, { opacity: 0.5, duration: 0.6 }, '<');

  /* pointer parallax + scroll rotation */
  let tx = 0, ty = 0, px = 0, py = 0, scrollRot = 0;
  window.addEventListener('pointermove', (e) => { tx = e.clientX / window.innerWidth - 0.5; ty = e.clientY / window.innerHeight - 0.5; });
  ScrollTrigger.create({ trigger: '#s3', start: 'top bottom', end: 'bottom top', scrub: true,
    onUpdate: (s) => { scrollRot = (s.progress - 0.5) * 1.3; } });

  const ro = new ResizeObserver(() => { const s = mount.clientWidth || size; renderer.setSize(s, s); });
  ro.observe(mount);

  let visible = true;
  ScrollTrigger.create({ trigger: '#s3', start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });

  const clock = new THREE.Clock(); let last = 0;
  const ZERO = new THREE.Vector3();
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) { last = clock.getElapsedTime(); return; }
    const t = clock.getElapsedTime(); const dt = Math.min(t - last, 0.05); last = t;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    hubGroup.rotation.y = Math.sin(t * 0.28) * 0.4 + px * 0.6 + scrollRot;
    hubGroup.rotation.x = -0.42 + py * 0.28;
    wire.rotation.y -= 0.004; wire.rotation.x += 0.0025;
    const pulse = 3.4 + Math.sin(t * 1.6) * 0.25; glow.scale.set(pulse, pulse, 1);
    packets.forEach((p) => {
      p.t += dt * p.speed;
      if (p.t >= 1) { p.t -= 1; p.a = p.b; p.b = Math.floor(Math.random() * N); if (p.b === p.a) p.b = (p.b + 1) % N; }
      let pos;
      if (p.t < 0.5) { const k = p.t / 0.5; pos = nodePos[p.a].clone().lerp(ZERO, k); }
      else { const k = (p.t - 0.5) / 0.5; pos = ZERO.clone().lerp(nodePos[p.b], k); }
      p.spr.position.copy(pos);
      p.spr.material.opacity = Math.sin(p.t * Math.PI) * 0.9 + 0.1;
    });
    renderer.render(scene, camera);
  }
  animate();
  return true;
}

/* ---------- Scene 4: chain (pinned + scrubbed on desktop) ---------- */
(function buildChain() {
  const steps = gsap.utils.toArray('#chain .chain-step');
  const arrows = gsap.utils.toArray('#chain .chain-arrow');
  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    gsap.set(steps, { opacity: 0, y: 16 }); gsap.set(arrows, { opacity: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#s4', start: 'top top', end: '+=1500', pin: true, scrub: 0.6 } });
    steps.forEach((step, i) => {
      tl.to(step, { opacity: 1, y: 0, duration: 1, ease: 'power2.out',
        onStart: () => step.classList.add('lit'), onReverseComplete: () => step.classList.remove('lit') });
      if (arrows[i]) tl.to(arrows[i], { opacity: 1, duration: 0.5 }, '<0.3');
    });
  });
  mm.add('(max-width: 767px)', () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#s4', start: 'top 55%' } });
    steps.forEach((step, i) => {
      gsap.set(step, { y: 16 });
      tl.to(step, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out',
        onStart: () => step.classList.add('lit') }, i === 0 ? 0 : '>-0.05');
      if (arrows[i]) tl.to(arrows[i], { opacity: 1, duration: 0.3 }, '>-0.1');
    });
  });
})();

/* ---------- Scene 6: AI agent cinematic (scan -> detect -> fly to you) ---------- */
(function agentCinematic() {
  const stage = document.getElementById('agentScene');
  const chips = gsap.utils.toArray('#agentScene .scan-chip');
  const orb = document.getElementById('agentOrb');
  const toast = document.getElementById('agentToast');
  const alertChip = stage.querySelector('.scan-chip.alert');
  const ORB = 34;
  const tx = (el) => el.offsetLeft + el.offsetWidth / 2 - ORB / 2;
  const ty = (el) => el.offsetTop + el.offsetHeight / 2 - ORB / 2;

  gsap.set(toast, { opacity: 0, y: 30, scale: 0.96 });
  gsap.set(orb, { opacity: 0, x: tx(chips[0]), y: ty(chips[0]) });

  const tl = gsap.timeline({ scrollTrigger: { trigger: '#s6', start: 'top 50%' } });
  tl.to(orb, { opacity: 1, duration: 0.3 });
  chips.forEach((chip) => {
    tl.to(orb, { x: tx(chip), y: ty(chip), duration: 0.34, ease: 'power1.inOut',
      onStart: () => chip.classList.add('lit'),
      onComplete: () => { if (chip !== alertChip) chip.classList.remove('lit'); } });
  });
  tl.to(orb, { x: tx(alertChip), y: ty(alertChip), duration: 0.3 })
    .add(() => { alertChip.classList.remove('lit'); alertChip.classList.add('alert-on'); })
    .to({}, { duration: 0.3 })
    .to(orb, { y: ty(alertChip) + 150, scale: 1.5, duration: 0.55, ease: 'power2.in' })
    .to(orb, { opacity: 0, duration: 0.2 }, '-=0.1')
    .to(toast, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.4)' }, '-=0.05');
})();

/* ---------- Scene 8: type-to-build ephemeral dashboard ---------- */
(function ask() {
  const typedEl = document.getElementById('askTyped');
  const promptEl = document.querySelector('.ask-prompt');
  const caret = document.getElementById('askCaret');
  const result = document.getElementById('askResult');
  const cards = gsap.utils.toArray('#askResult .dash-card');
  const bars = gsap.utils.toArray('#askResult .bar i');
  const phrase = 'how’s this month looking?';
  let done = false;
  gsap.set(result, { opacity: 0, y: 20 }); gsap.set(cards, { opacity: 0, y: 14 });
  gsap.to(caret, { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: 'steps(1)' });
  ScrollTrigger.create({
    trigger: '#s8', start: 'top 45%', once: true,
    onEnter: () => {
      if (done) return; done = true; promptEl.style.display = 'none';
      const state = { n: 0 };
      gsap.to(state, { n: phrase.length, duration: 1.6, ease: 'none',
        onUpdate: () => { typedEl.textContent = phrase.slice(0, Math.round(state.n)); },
        onComplete: () => {
          gsap.timeline()
            .to(result, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '+=0.25')
            .to(cards, { opacity: 1, y: 0, duration: 0.45, stagger: 0.12, ease: 'back.out(1.5)' }, '-=0.1')
            .fromTo(bars, { height: 0 }, { height: (i, t) => t.style.getPropertyValue('--h'), duration: 0.8, stagger: 0.08, ease: 'power2.out' }, '-=0.3');
        }
      });
    }
  });
})();

/* ---------- Scene 10: CV stat counter ---------- */
(function cvCounter() {
  const el = document.querySelector('.cv-num[data-to]');
  if (!el) return; const to = +el.dataset.to; const st = { n: 0 };
  ScrollTrigger.create({ trigger: '#s10', start: 'top 65%', once: true,
    onEnter: () => { gsap.to(st, { n: to, duration: 1.2, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(st.n); } }); } });
})();

/* ---------- Boot: try 3D hub, fall back to 2D ---------- */
if (initHub3D()) {
  const h = document.getElementById('hub'); if (h) h.style.display = 'none';
} else {
  const m = document.getElementById('hub3d'); if (m) m.style.display = 'none';
  buildHub2D();
}
