/*
 * Shim mínimo do p5.js (modo global), APENAS para testes automáticos offline.
 * Implementa só as funções que a app usa, sobre o Canvas 2D. Não faz parte da app.
 */
(function () {
  const g = window;
  let canvas, ctx, density = 1, lastFrame = 0, start = performance.now();
  const state = { fill: '#fff', stroke: '#000', doFill: true, doStroke: true, weight: 1, align: 'center', baseline: 'middle', size: 12, font: 'sans-serif' };
  const stack = [];
  g.CENTER = 'center'; g.ROUND = 'round'; g.HALF_PI = Math.PI / 2; g.TWO_PI = Math.PI * 2;
  g.touches = []; g.mouseX = 0; g.mouseY = 0; g.deltaTime = 16;
  g.windowWidth = innerWidth; g.windowHeight = innerHeight;
  g.millis = () => performance.now() - start;
  g.displayDensity = () => devicePixelRatio || 1;
  g.pixelDensity = (d) => { density = d; resize(g.width, g.height); };
  function resize(w, h) { g.width = w; g.height = h; canvas.width = w * density; canvas.height = h * density; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; ctx.setTransform(density, 0, 0, density, 0, 0); }
  g.createCanvas = (w, h) => { canvas = document.createElement('canvas'); document.body.appendChild(canvas); ctx = canvas.getContext('2d'); g.drawingContext = ctx; resize(w, h); };
  g.resizeCanvas = (w, h) => resize(w, h);
  function css(c) { if (typeof c === 'string') return c; return `rgba(${c.r},${c.g},${c.b},${c.a / 255})`; }
  g.color = (hex) => { const n = parseInt(hex.slice(1), 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 255, setAlpha(a) { this.a = a; } }; };
  g.background = (c) => { ctx.save(); ctx.setTransform(density, 0, 0, density, 0, 0); ctx.fillStyle = css(c); ctx.fillRect(0, 0, g.width, g.height); ctx.restore(); };
  g.fill = (c) => { state.fill = css(c); state.doFill = true; };
  g.noFill = () => { state.doFill = false; };
  g.stroke = (c) => { state.stroke = css(c); state.doStroke = true; };
  g.noStroke = () => { state.doStroke = false; };
  g.strokeWeight = (w) => { state.weight = w; };
  g.strokeCap = (c) => { ctx.lineCap = c; };
  function paint(closed = true) { if (state.doFill && closed) { ctx.fillStyle = state.fill; ctx.fill(); } if (state.doStroke) { ctx.strokeStyle = state.stroke; ctx.lineWidth = state.weight; ctx.stroke(); } }
  g.rect = (x, y, w, h, r) => { ctx.beginPath(); if (r && ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); paint(); };
  g.circle = (x, y, d) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, d / 2), 0, Math.PI * 2); paint(); };
  g.triangle = (a, b, c, d, e, f) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); paint(); };
  g.line = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); if (state.doStroke) { ctx.strokeStyle = state.stroke; ctx.lineWidth = state.weight; ctx.stroke(); } };
  g.arc = (x, y, w, h, s, e) => { ctx.beginPath(); ctx.arc(x, y, w / 2, s, e); paint(false); };
  g.textFont = (f) => { state.font = f; };
  g.textAlign = (a, b) => { state.align = a; state.baseline = b === 'center' ? 'middle' : b; };
  g.textSize = (s) => { state.size = s; };
  g.text = (t, x, y) => { ctx.font = `${state.size}px ${state.font}`; ctx.textAlign = state.align; ctx.textBaseline = state.baseline; if (state.doFill) { ctx.fillStyle = state.fill; ctx.fillText(t, x, y); } };
  g.push = () => { stack.push({ ...state }); ctx.save(); };
  g.pop = () => { Object.assign(state, stack.pop()); ctx.restore(); };
  g.translate = (x, y) => ctx.translate(x, y);

  function frame(t) { g.deltaTime = lastFrame ? t - lastFrame : 16; lastFrame = t; g.draw && g.draw(); requestAnimationFrame(frame); }
  function pos(e) { g.mouseX = e.clientX; g.mouseY = e.clientY; }
  addEventListener('load', () => {
    g.setup && g.setup();
    requestAnimationFrame(frame);
    addEventListener('mousedown', (e) => { pos(e); g.mousePressed && g.mousePressed(); });
    addEventListener('mousemove', (e) => { pos(e); if (e.buttons) g.mouseDragged && g.mouseDragged(); });
    addEventListener('mouseup', (e) => { pos(e); g.mouseReleased && g.mouseReleased(); });
    addEventListener('resize', () => { g.windowWidth = innerWidth; g.windowHeight = innerHeight; g.windowResized && g.windowResized(); });
  });
})();
