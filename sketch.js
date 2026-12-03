/**
 * Camada exterior (frameworks): ponto de entrada do p5.js.
 *
 * Este ficheiro é o "composition root": o único sítio onde os objetos das
 * várias camadas são criados e ligados entre si. Contém também as funções
 * que o p5.js chama automaticamente (setup, draw, eventos de toque e de rato).
 */

const STORAGE_KEY = 'simple-tools.v1';
const MOUSE_AFTER_TOUCH_MS = 800; // ignora eventos de rato "fantasma" gerados após um toque

let appState; // estado da app (domínio + aplicação)
let repository; // persistência (infraestrutura)
let layout; // medidas do ecrã (apresentação)
let screenNavigator; // ecrãs e transições (apresentação) — não se chama "navigator" para não esconder o window.navigator do browser
let recognizer; // gestos (apresentação)
let lastTouchTime = -Infinity;

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(Math.min(2, displayDensity())); // nitidez sem pesar em ecrãs de densidade muito alta

  // 1. Restaurar o estado guardado (ou começar do zero).
  repository = new LocalStorageRepository(STORAGE_KEY);
  appState = AppState.fromJSON(repository.load(), Date.now());

  // 2. Criar os ecrãs. Sempre que algo muda, o estado é guardado (Lei 8, Confiança).
  const saveState = () => repository.save(appState.toJSON());
  const screens = [
    new TimerScreen(appState.timer, { onChange: saveState }),
    new CounterScreen(appState.counter, { onChange: saveState }),
    new OrganizerScreen(appState.board, { onChange: saveState }),
  ];

  // 3. Navegação: a app reabre na última ferramenta usada (RF03; Lei 3, Tempo).
  screenNavigator = new ScreenNavigator(screens, appState.currentScreen, (index) => {
    appState.setCurrentScreen(index);
    saveState();
  });

  // 4. Gestos: o reconhecedor só fala com o navegador.
  recognizer = new GestureRecognizer({
    onTap: (x, y) => screenNavigator.handleTap(x, y),
    onLongPress: (x, y) => screenNavigator.handleLongPress(x, y),
    canLongPressAt: (x, y) => screenNavigator.canLongPressAt(x, y),
    onDragStart: (x, y, axis) => screenNavigator.handleDragStart(x, y, axis),
    onDrag: (dx, dy, x, y) => screenNavigator.handleDrag(dx, dy, x, y),
    onDragEnd: (dx, dy) => screenNavigator.handleDragEnd(dx, dy),
  });

  applyLayout();
}

function draw() {
  const now = millis();
  const delta = Math.min(deltaTime, 100); // evita saltos depois de a aba estar em segundo plano

  recognizer.update(now);
  screenNavigator.update(delta);

  background(Theme.colors.background);
  screenNavigator.draw();

  const current = screenNavigator.current();
  PageIndicator.draw(layout, screenNavigator.index, screenNavigator.screens, screenNavigator.isSettled() && current.indicatorOnAccent(), now);

  // Anel da pressão longa, só onde a pressão longa tem efeito.
  const start = recognizer.getStartPoint();
  const progress = recognizer.getLongPressProgress(now);
  if (progress > 0 && screenNavigator.canLongPressAt(start.x, start.y)) {
    LongPressRing.draw(start.x, start.y, progress, current.getAccentColor(), layout);
  }
}

/** Recalcula as medidas quando o ecrã muda de tamanho (RNF04). */
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  applyLayout();
}

function applyLayout() {
  layout = new Layout(width, height);
  screenNavigator.setLayout(layout);
}

// ---------------------------------------------------------------------------
// Eventos de entrada. No telemóvel o p5.js chama as funções touch*; no
// computador (para testar no Web Editor) chama as funções mouse*.
// Devolver false impede o browser de fazer scroll, zoom ou seleção de texto.
// ---------------------------------------------------------------------------

/** Posição atual do dedo (ou do rato). */
function pointerPosition() {
  if (touches.length > 0) return { x: touches[0].x, y: touches[0].y };
  return { x: mouseX, y: mouseY };
}

function touchStarted() {
  lastTouchTime = millis();
  const p = pointerPosition();
  recognizer.pointerDown(p.x, p.y, millis());
  return false;
}

function touchMoved() {
  lastTouchTime = millis();
  const p = pointerPosition();
  recognizer.pointerMove(p.x, p.y);
  return false;
}

function touchEnded() {
  lastTouchTime = millis();
  if (touches.length > 0) return false; // ainda há um dedo no ecrã
  recognizer.pointerUp(mouseX, mouseY, millis());
  return false;
}

/** @returns {boolean} true se o evento de rato é real (não gerado por um toque) */
function isRealMouseEvent() {
  return millis() - lastTouchTime > MOUSE_AFTER_TOUCH_MS;
}

function mousePressed() {
  if (isRealMouseEvent()) recognizer.pointerDown(mouseX, mouseY, millis());
  return false;
}

function mouseDragged() {
  if (isRealMouseEvent()) recognizer.pointerMove(mouseX, mouseY);
  return false;
}

function mouseReleased() {
  if (isRealMouseEvent()) recognizer.pointerUp(mouseX, mouseY, millis());
  return false;
}
