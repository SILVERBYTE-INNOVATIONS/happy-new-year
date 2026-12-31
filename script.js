const N = 9000;
const midnight = new Date(2027, 0, 1).getTime();
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Sample each digit in its own slot, so only the last one has to move
function sample(ch, slot, count) {
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 260;
  const g = c.getContext('2d');
  g.font = '220px "Archivo Black","Arial Black",sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText(ch, 100, 138);
  const d = g.getImageData(0, 0, 200, 260).data;
  const px = [];
  const out = [];
  for (let i = 3; i < d.length; i += 4) if (d[i] > 128) px.push((i - 3) / 4);
  for (let i = 0; i < count; i++) {
    const p = px[Math.floor((i + Math.random()) * px.length / count)];
    out.push([
      (p % 200 - 100) / 100 + (slot - 1.5) * 1.6,
      (130 - Math.floor(p / 200)) / 100,
      (Math.random() - .5) * .25
    ]);
  }
  return out;
}

function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  document.body.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, .1, 100);
  const from = [];
  const to = [];
  const per = N / 4;
  [...'2026'].forEach((ch, i) => {
    const a = sample(ch, i, per);
    from.push(...a);
    to.push(...(i === 3 ? sample('7', 3, per) : a));
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(from.flat(), 3));
  geo.setAttribute('target', new THREE.Float32BufferAttribute(to.flat(), 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { t: { value: 0 }, m: { value: 0 }, size: { value: 1 } },
    vertexShader: `
      attribute vec3 target;
      uniform float t, m, size;
      varying float s;
      void main() {
        vec3 p = mix(position, target, m);
        float moving = step(.001, distance(position, target));
        p.z += sin(p.x * 3. + t * 2.) * cos(p.y * 2. + t) * .12
             + moving * sin(m * 3.14159) * sin(p.y * 9. + t * 4.) * .5;
        s = pow(.5 + .5 * sin(p.x * 1.7 + p.y * 2.3 - t * 1.5), 3.);
        vec4 v = modelViewMatrix * vec4(p, 1.);
        gl_PointSize = size / -v.z;
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `
      varying float s;
      void main() {
        vec2 c = gl_PointCoord * 2. - 1.;
        float r = dot(c, c);
        if (r > 1.) discard;
        float shine = max(0., 1. - length(c - vec2(-.3, -.35)) * 1.8);
        vec3 col = mix(vec3(.38, .43, .5), vec3(.88, .92, .97), s) + shine * .6;
        gl_FragColor = vec4(col, (1. - r * r) * .9);
      }`
  });
  scene.add(new THREE.Points(geo, mat));

  function resize() {
    const w = innerWidth;
    const h = innerHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tan = Math.tan(Math.PI / 8);
    camera.position.z = Math.max(8, 3.5 / (tan * camera.aspect)); // fit all four digits
    camera.updateProjectionMatrix();
    mat.uniforms.size.value = .055 * h * ratio / (2 * tan);
  }
  addEventListener('resize', resize);
  resize();

  let previewUntil = 0;
  let m = 0;
  let last = performance.now();
  const button = document.getElementById('preview');
  const clock = document.getElementById('clock');
  button.onclick = () => previewUntil = Date.now() + 5000;

  const fx = document.createElement('canvas');
  const f = fx.getContext('2d');
  document.body.append(fx);
  let sparks = [];
  let nextBurst = 0;

  function fireworks(now, on) {
    const w = innerWidth;
    const h = innerHeight;
    if (fx.width !== w || fx.height !== h) {
      fx.width = w;
      fx.height = h;
    }
    f.globalCompositeOperation = 'destination-out';
    f.fillStyle = 'rgba(0,0,0,.18)';
    f.fillRect(0, 0, w, h);
    f.globalCompositeOperation = 'lighter';
    if (on && now > nextBurst) {
      nextBurst = now + 350 + Math.random() * 450;
      const x = w * (.1 + Math.random() * .8);
      const y = h * (.08 + Math.random() * .4);
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * 6.283;
        const v = Math.sqrt(Math.random()) * Math.min(w, h) / 130;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 1
        });
      }
    }
    sparks = sparks.filter(p => p.life > 0);
    for (const p of sparks) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= .97;
      p.vy = p.vy * .97 + .05;
      p.life -= .014;
      f.fillStyle = `rgba(215,228,242,${Math.max(0, p.life)})`;
      f.beginPath();
      f.arc(p.x, p.y, 1.8, 0, 6.283);
      f.fill();
    }
  }

  (function frame(now) {
    const left = midnight - Date.now();
    const previewing = Date.now() < previewUntil;
    const goal = left <= 0 || previewing ? 1 : 0;
    const step = Math.min((now - last) / 2500, .05);
    last = now;
    m = still ? goal : m + Math.max(-step, Math.min(step, goal - m));
    mat.uniforms.m.value = m * m * (3 - 2 * m);
    mat.uniforms.t.value = still ? 0 : now / 1000;
    let text = 'Happy New Year';
    if (left > 0) {
      const s = Math.ceil(left / 1000);
      text = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
        .map(n => String(n).padStart(2, '0'))
        .join(':');
    }
    if (previewing && left > 0) text = 'Preview';
    if (clock.textContent !== text) clock.textContent = text;
    button.hidden = left <= 0;
    renderer.render(scene, camera);
    if (!still) fireworks(now, goal === 1);
    requestAnimationFrame(frame);
  })(last);
}

// Wait briefly for the font, but never block on it
Promise.race([
  document.fonts.load('220px "Archivo Black"'),
  new Promise(r => setTimeout(r, 1500))
]).then(start, start);