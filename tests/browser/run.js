// Teste de fumo no Chromium (offline, com o shim do p5). Gera capturas em out/.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const url = 'file://' + path.resolve(__dirname, 'index.test.html');
  await page.goto(url);
  await page.waitForTimeout(400);
  const shot = (n) => page.screenshot({ path: `out/${n}.png` });
  const m = page.mouse;
  const tap = async (x, y) => { await m.move(x, y); await m.down(); await page.waitForTimeout(60); await m.up(); await page.waitForTimeout(80); };
  const drag = async (x1, y1, x2, y2, steps = 12) => { await m.move(x1, y1); await m.down(); for (let i = 1; i <= steps; i++) { await m.move(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps); await page.waitForTimeout(16); } await m.up(); await page.waitForTimeout(500); };
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('simple-tools.v1') || 'null'));

  await shot('01-timer-idle-default');
  // Arrastar para cima: 5 min + 20 min (20/60 da altura)
  await drag(200, 600, 200, 600 - 844 * 20 / 60);
  await shot('02-timer-idle-25');
  let s = await state(); console.log('timer minutes', s.timer.durationMs / 60000);
  await tap(200, 300); await page.waitForTimeout(1300);
  await shot('03-timer-running');
  s = await state(); console.log('timer state', s.timer.state);
  // Arrasto a correr é ignorado
  await drag(200, 600, 200, 300); s = await state(); console.log('after drag running minutes', s.timer.durationMs / 60000);
  await tap(200, 300); await shot('04-timer-paused');
  // Pressão longa: mostrar anel e reiniciar
  await m.move(200, 300); await m.down(); await page.waitForTimeout(450); await shot('05-timer-longpress-ring'); await page.waitForTimeout(400); await m.up(); await page.waitForTimeout(100);
  s = await state(); console.log('after long press', s.timer.state);
  // Deslizar para o contador
  await drag(330, 400, 60, 400); s = await state(); console.log('screen', s.currentScreen);
  for (let i = 0; i < 7; i++) await tap(120 + i * 25, 560 + (i % 2) * 40);
  await page.waitForTimeout(120);
  await shot('06-counter-ripples');
  await drag(200, 300, 200, 420); s = await state(); console.log('counter', s.counter.value);
  await page.waitForTimeout(800);
  await shot('07-counter');
  // Para o organizador
  await drag(330, 400, 60, 400);
  const st = await page.evaluate(() => ({ y: layout.buttonsY, cx: layout.centerX, sp: layout.buttonSpacing }));
  for (let i = 0; i < 7; i++) await tap(st.cx + ((i % 3) - 1) * st.sp, st.y);
  await page.waitForTimeout(500);
  await shot('08-organizer');
  s = await state(); console.log('tasks', s.board.tasks.length);
  // Concluir a primeira tarefa
  const first = await page.evaluate(() => { const t = appState.board.getTasks()[0]; return layout.taskToPixels(t.x, t.y); });
  await tap(first.x, first.y); await page.waitForTimeout(120);
  await shot('09-organizer-particles');
  s = await state(); console.log('tasks after complete', s.board.tasks.length);
  // Mover uma tarefa (arrasto horizontal sobre a tarefa não muda de ecrã)
  const t2 = await page.evaluate(() => { const t = appState.board.getTasks()[0]; return { id: t.id, ...layout.taskToPixels(t.x, t.y) }; });
  await drag(t2.x, t2.y, Math.max(40, t2.x - 150), t2.y + 60);
  s = await state(); console.log('screen after task drag', s.currentScreen, 'moved', JSON.stringify(s.board.tasks.find(t => t.id === t2.id)));
  // Encher até 12 → botões esbatidos
  for (let i = 0; i < 8; i++) await tap(st.cx, st.y);
  await page.waitForTimeout(500); s = await state(); console.log('tasks full', s.board.tasks.length);
  await shot('10-organizer-full');
  // Persistência: recarregar a página
  await page.reload(); await page.waitForTimeout(500);
  s = await state(); console.log('after reload screen', s.currentScreen, 'tasks', s.board.tasks.length, 'counter', s.counter.value);
  await shot('11-after-reload');
  // Pressão longa no fundo → limpar
  await m.move(st.cx, 40); await m.down(); await page.waitForTimeout(800); await m.up(); await page.waitForTimeout(100);
  await shot('12-organizer-cleared');
  s = await state(); console.log('tasks after clear', s.board.tasks.length);
  // Extremidade direita: deslizar não muda
  await drag(330, 400, 60, 400); s = await state(); console.log('screen at edge', s.currentScreen);
  // Temporizador a terminar: forçar 1 min e avançar o relógio
  await drag(60, 400, 330, 400); await drag(60, 400, 330, 400);
  await page.evaluate(() => { appState.timer.reset(); appState.timer.setMinutes(1); appState.timer.toggle(Date.now() - 61000); });
  await page.waitForTimeout(400);
  await shot('13-timer-finished');
  await drag(330, 400, 60, 400); await page.waitForTimeout(300);
  await shot('14-counter-attention-dot');
  // Tablet / ecrã largo
  await page.setViewportSize({ width: 820, height: 1180 }); await page.waitForTimeout(500);
  await shot('15-tablet');
  console.log('ERRORS:', errors.length ? errors : 'none');
  await browser.close();
})();
