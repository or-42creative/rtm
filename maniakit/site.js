{
  // כתובת שמקבלת את הטופס (למשל Formspree או פונקציה בשרת). כל עוד היא ריקה, שום דבר לא נשלח.
  const ENDPOINT = '';
  const $ = id => document.getElementById(id);
  for (const a of document.querySelectorAll('[data-p]')) a.addEventListener('click', () => { $('m-brief').click(); $(a.dataset.p).click(); });
  for (const b of document.querySelectorAll('[data-d]')) b.onclick = () => $(b.dataset.d).showModal();

  const form = $('form'), msg = $('msg');
  const mode = () => {
    const quote = $('m-quote').checked;
    $('l-brief').textContent = quote ? 'מה לתמחר?' : 'הבריף';
    $('w-file').hidden = $('f-file').disabled = quote;
    $('w-nda').hidden = $('f-nda').disabled = !quote;
    msg.textContent = '';
  };
  $('m-brief').onchange = $('m-quote').onchange = mode;
  form.onreset = () => setTimeout(mode);
  mode();
  form.onsubmit = async e => {
    e.preventDefault();
    const bad = [...form.elements].find(f => f.willValidate && !f.checkValidity());
    for (const f of form.elements) f.removeAttribute('aria-invalid');
    if (bad) {
      bad.setAttribute('aria-invalid', 'true');
      msg.textContent = { 'f-name': 'חסר שם.', 'f-tel': 'חסר טלפון תקין.', 'f-brand': 'חסר מותג.', 'f-role': 'חסר תפקיד.', 'f-mail': 'חסר מייל תקין. בלי מייל אין איך לחזור אליכם.', 'f-brief': $('m-quote').checked ? 'חסר מה לתמחר.' : 'חסר בריף.' }[bad.id];
      return bad.focus();
    }
    if (!ENDPOINT) return msg.textContent = 'הטופס עוד לא מחובר למייל. שום דבר לא נשלח.';
    msg.textContent = 'שולח...';
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      if (!r.ok) throw r.status;
      form.reset();
      setTimeout(() => { msg.textContent = 'קיבלתי. תוך יום עסקים תקבלו הצעה מפורטת לחתימה ולינק לתשלום.'; }, 20);
    } catch { msg.textContent = 'לא נשלח. נסו שוב.'; }
  };

  /* ---------- תנועה ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement, still = $('still'), jump = $('jump');
  const loops = [...document.querySelectorAll('video[loop]')];
  let moving = !reduce.matches, raf = 0;

  // סרטון רץ רק כשהוא על המסך
  const seen = new Set();
  const play = v => { v.play()?.catch(() => {}); };
  const vio = new IntersectionObserver(es => {
    for (const e of es) {
      const v = e.target;
      e.isIntersecting ? seen.add(v) : seen.delete(v);
      if (!moving) continue;
      if (v === jump) {
        if (e.intersectionRatio > .55) play(v);
        else if (!e.isIntersecting) { v.pause(); v.currentTime = 0; }
      } else e.isIntersecting ? play(v) : v.pause();
    }
  }, { threshold: [0, .56] });
  for (const v of [...loops, jump]) vio.observe(v);

  // כניסה של אלמנטים: תזוזה בלבד, הטקסט תמיד קריא
  const rio = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in-view'); rio.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const e of document.querySelectorAll('.rv')) rio.observe(e);

  // בועות
  const bub = $('bub');
  const bubbles = (n, fast) => {
    if (!moving) return;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'), s = 6 + Math.random() ** 2 * 44;
      b.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-duration:${(fast ? 1.4 : 6) + Math.random() * (fast ? 1.4 : 5)}s;animation-delay:${Math.random() * (fast ? .5 : 1)}s`;
      b.onanimationend = () => b.remove();
      bub.append(b);
    }
  };
  document.querySelector('.faq dd a').addEventListener('click', () => bubbles(60, true));

  // מים: ציור ב-WebGL, מעמיק עם הגלילה ומגיב לעכבר
  const cv = $('water'), gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
  const how = $('how'), faq = $('faq'), hand = $('hand'), head = document.querySelector('header');
  const drops = new Float32Array(24).fill(-99);
  let di = 0, last = 0, lx = 0, ly = 0, u = null, shade = -1;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 r;uniform float t,d,s;uniform vec3 q[8];
void main(){
  vec2 px=gl_FragCoord.xy/r.y; float hit=0.; vec2 off=vec2(0.);
  for(int i=0;i<8;i++){ float a=t-q[i].z; if(a>0.&&a<2.4){ vec2 v=px-q[i].xy; float l=length(v)+1e-4;
    float w=sin((l-a*.34)*70.)*exp(-abs(l-a*.34)*22.)*(1.-a/2.4); off+=v/l*w*.022; hit+=w; } }
  vec2 p=mod((px+off+vec2(0.,s))*7.2,6.28318)-250.; vec2 i=p; float c=1.,T=t*.42;
  for(int n=0;n<4;n++){ float k=T*(1.-3.5/float(n+1));
    i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005))); }
  c=1.17-pow(c/4.,1.4); float ca=pow(abs(c),8.);
  vec3 a=mix(vec3(.225,.70,.735),vec3(.03,.40,.48),smoothstep(0.,.55,d));
  a=mix(a,vec3(.02,.19,.25),smoothstep(.5,1.,d));
  a*=1.+.10*(gl_FragCoord.y/r.y-.5);
  float g=mix(.42,.07,smoothstep(0.,.9,d));
  gl_FragColor=vec4(a+min(ca,1.)*g+max(hit,0.)*.10*(1.-d*.5),1.);
}`));
    gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
      gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
      u = Object.fromEntries(['r', 't', 'd', 's', 'q'].map(n => [n, gl.getUniformLocation(pr, n)]));
    }
  }
  const size = () => {
    const k = Math.min(1, 1100 / innerWidth);
    cv.width = innerWidth * k; cv.height = innerHeight * k;
    gl?.viewport(0, 0, cv.width, cv.height);
  };
  const frame = now => {
    raf = moving ? requestAnimationFrame(frame) : 0;
    if (moving && now - last < 30) return;
    last = now;
    const y = scrollY, H = innerHeight, t0 = how.offsetTop, depth = Math.max(0, Math.min(1, (y - t0) / (faq.offsetTop - t0)));
    const dk = Math.round(depth * 40);
    if (dk !== shade) {
      // צבע בסיס זהה לציור, גם כשאין WebGL
      shade = dk;
      const A = [57, 178, 187], B = [8, 102, 122], C = [5, 48, 64], f = dk / 40, k = f < .55 ? f / .55 : (f - .55) / .45, P = f < .55 ? A : B, Q = f < .55 ? B : C;
      cv.style.backgroundColor = `rgb(${P.map((v, i) => Math.round(v + (Q[i] - v) * k))})`;
    }
    if (u) {
      gl.uniform2f(u.r, cv.width, cv.height); gl.uniform1f(u.t, now / 1000 + 20);
      gl.uniform1f(u.d, depth); gl.uniform1f(u.s, -y / H * .9);
      gl.uniform3fv(u.q, drops); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (moving) {
      const r = how.getBoundingClientRect(), k = Math.max(0, Math.min(1, (H - r.top) / (r.height * .95)));
      hand.style.transform = `translateY(${(1 - k) * 62}%) rotate(${Math.sin(now / 1400) * 1.6}deg)`;
      if (y > faq.offsetTop - H && bub.childElementCount < 12 && Math.random() < .06) bubbles(1);
    } else hand.style.transform = '';
  };
  addEventListener('pointermove', e => {
    if (!u || !moving || Math.hypot(e.clientX - lx, e.clientY - ly) < 70) return;
    lx = e.clientX; ly = e.clientY;
    drops.set([lx / innerHeight, 1 - ly / innerHeight, performance.now() / 1000 + 20], di * 3);
    di = (di + 1) % 8;
  }, { passive: true });
  addEventListener('resize', () => { size(); if (!moving) frame(performance.now()); });
  addEventListener('scroll', () => { if (!moving) frame(performance.now()); }, { passive: true });

  const set = on => {
    moving = on;
    root.classList.toggle('calm', !on);
    still.setAttribute('aria-pressed', String(!on));
    still.setAttribute('aria-label', on ? 'עצירת התנועה' : 'הפעלת התנועה');
    if (on) { for (const v of seen) play(v); if (!raf) raf = requestAnimationFrame(frame); }
    else { for (const v of [...loops, jump]) v.pause(); bub.replaceChildren(); cancelAnimationFrame(raf); raf = 0; frame(performance.now()); }
  };
  still.onclick = () => set(!moving);
  reduce.addEventListener('change', () => set(!reduce.matches));
  size(); set(moving);
}
