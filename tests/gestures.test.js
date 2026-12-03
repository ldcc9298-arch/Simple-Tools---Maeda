/**
 * Testes do reconhecedor de gestos (não precisa de p5.js).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./loadScripts');

loadScripts(['src/presentation/GestureRecognizer.js'], ['GestureRecognizer']);

function recorder(canLongPress = true) {
  const events = [];
  const handlers = {
    onTap: (x, y) => events.push(['tap', x, y]),
    onLongPress: (x, y) => events.push(['longPress', x, y]),
    canLongPressAt: () => canLongPress,
    onDragStart: (x, y, axis) => events.push(['dragStart', axis]),
    onDrag: (dx, dy) => events.push(['drag', dx, dy]),
    onDragEnd: (dx, dy) => events.push(['dragEnd', dx, dy]),
  };
  return { events, recognizer: new GestureRecognizer(handlers) };
}

test('toque: pouco movimento e menos de 300 ms', () => {
  const { events, recognizer } = recorder();
  recognizer.pointerDown(100, 100, 0);
  recognizer.pointerMove(104, 103);
  recognizer.pointerUp(104, 103, 200);
  assert.deepEqual(events, [['tap', 100, 100]]);
});

test('toque demorado (entre 300 e 700 ms) é ignorado', () => {
  const { events, recognizer } = recorder();
  recognizer.pointerDown(0, 0, 0);
  recognizer.update(500);
  recognizer.pointerUp(0, 0, 500);
  assert.deepEqual(events, []);
});

test('pressão longa aos 700 ms e não gera toque ao levantar', () => {
  const { events, recognizer } = recorder();
  recognizer.pointerDown(50, 60, 0);
  assert.equal(recognizer.getLongPressProgress(350), 0.5);
  recognizer.update(699);
  recognizer.update(700);
  recognizer.pointerUp(50, 60, 900);
  assert.deepEqual(events, [['longPress', 50, 60]]);
});

test('pressão longa onde não tem efeito não dispara', () => {
  const { events, recognizer } = recorder(false);
  recognizer.pointerDown(0, 0, 0);
  recognizer.update(800);
  recognizer.pointerUp(0, 0, 900);
  assert.deepEqual(events, []);
});

test('arrasto: o eixo dominante fica preso até ao fim', () => {
  const { events, recognizer } = recorder();
  recognizer.pointerDown(0, 0, 0);
  recognizer.pointerMove(30, 5); // horizontal
  recognizer.pointerMove(30, 80); // mesmo que depois vá na vertical
  recognizer.pointerUp(30, 80, 400);
  assert.deepEqual(events[0], ['dragStart', 'horizontal']);
  assert.deepEqual(events.at(-1), ['dragEnd', 30, 80]);
});

test('um segundo dedo é ignorado', () => {
  const { events, recognizer } = recorder();
  recognizer.pointerDown(0, 0, 0);
  recognizer.pointerDown(200, 200, 10);
  recognizer.pointerUp(0, 0, 100);
  assert.deepEqual(events, [['tap', 0, 0]]);
});
