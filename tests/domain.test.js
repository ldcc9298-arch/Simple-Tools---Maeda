/**
 * Testes do domínio e da aplicação (correm com: node --test tests/).
 * Não precisam de browser nem de p5.js — é a vantagem da clean architecture.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./loadScripts');

loadScripts(
  [
    'src/domain/Priority.js',
    'src/domain/Timer.js',
    'src/domain/Counter.js',
    'src/domain/Task.js',
    'src/domain/TaskBoard.js',
    'src/application/AppState.js',
    'src/application/StateRepository.js',
    'src/infrastructure/LocalStorageRepository.js',
  ],
  ['Priority', 'PRIORITY_ORDER', 'TimerState', 'Timer', 'Counter', 'Task', 'TaskBoard', 'AppState', 'StateRepository', 'LocalStorageRepository']
);

const MIN = 60 * 1000;

test('Timer: limita a duração entre 1 e 60 minutos', () => {
  const timer = new Timer(5);
  timer.setMinutes(0);
  assert.equal(timer.getMinutes(), 1);
  timer.setMinutes(120);
  assert.equal(timer.getMinutes(), 60);
  timer.setMinutes(24.6);
  assert.equal(timer.getMinutes(), 25);
});

test('Timer: ciclo completo repouso → a correr → pausa → a correr → fim → repouso', () => {
  const timer = new Timer(1);
  timer.toggle(0);
  assert.equal(timer.getState(), TimerState.RUNNING);
  assert.equal(timer.getRemainingMs(20_000), 40_000);

  timer.toggle(20_000);
  assert.equal(timer.getState(), TimerState.PAUSED);
  assert.equal(timer.getRemainingMs(999_999), 40_000, 'em pausa o tempo não avança');

  timer.toggle(100_000);
  assert.equal(timer.update(139_999), false);
  assert.equal(timer.update(140_000), true);
  assert.equal(timer.getState(), TimerState.FINISHED);
  assert.equal(timer.getRemainingMs(150_000), 0);

  timer.toggle(150_000);
  assert.equal(timer.getState(), TimerState.IDLE);
  assert.equal(timer.getRemainingMs(150_000), MIN, 'volta à última duração definida');
});

test('Timer: não deixa mudar a duração a correr (D35)', () => {
  const timer = new Timer(10);
  timer.toggle(0);
  assert.equal(timer.setMinutes(20), false);
  assert.equal(timer.getMinutes(), 10);
});

test('Timer: reset volta ao repouso', () => {
  const timer = new Timer(10);
  timer.toggle(0);
  timer.reset();
  assert.equal(timer.getState(), TimerState.IDLE);
  assert.equal(timer.getRemainingMs(5 * MIN), 10 * MIN);
});

test('Timer: continua certo depois de a página ser fechada (RF11)', () => {
  const timer = new Timer(10);
  timer.toggle(0);
  const saved = JSON.parse(JSON.stringify(timer.toJSON()));

  const reopened = Timer.fromJSON(saved, 4 * MIN);
  assert.equal(reopened.getState(), TimerState.RUNNING);
  assert.equal(reopened.getRemainingMs(4 * MIN), 6 * MIN);

  const reopenedLate = Timer.fromJSON(saved, 30 * MIN);
  assert.equal(reopenedLate.getState(), TimerState.FINISHED);
});

test('Timer: dados inválidos dão um temporizador novo', () => {
  assert.equal(Timer.fromJSON(null, 0).getState(), TimerState.IDLE);
  assert.equal(Timer.fromJSON({ durationMs: 'x' }, 0).getMinutes(), Timer.DEFAULT_MINUTES);
});

test('Counter: soma, subtrai sem passar abaixo de zero e repõe', () => {
  const counter = new Counter();
  counter.increment();
  counter.increment();
  assert.equal(counter.getValue(), 2);
  assert.equal(counter.decrement(), true);
  assert.equal(counter.decrement(), true);
  assert.equal(counter.decrement(), false);
  assert.equal(counter.getValue(), 0);
  counter.increment();
  counter.reset();
  assert.equal(counter.getValue(), 0);
  assert.equal(Counter.fromJSON({ value: -5 }).getValue(), 0);
});

test('TaskBoard: limite de 12 tarefas (D31)', () => {
  const board = new TaskBoard();
  for (let i = 0; i < 12; i++) assert.notEqual(board.add(Priority.LOW, 0.5, 0.5), null);
  assert.equal(board.isFull(), true);
  assert.equal(board.add(Priority.HIGH, 0.5, 0.5), null);
});

test('TaskBoard: concluir, mover, trazer para a frente e limpar', () => {
  const board = new TaskBoard();
  const a = board.add(Priority.HIGH, 0.1, 0.1);
  const b = board.add(Priority.MEDIUM, 0.2, 0.2);
  board.add(Priority.LOW, 0.3, 0.3);

  board.move(a.id, 2, -1);
  assert.deepEqual([a.x, a.y], [1, 0], 'posições ficam limitadas a [0, 1]');

  board.bringToFront(a.id);
  assert.equal(board.getTasks().at(-1).id, a.id);

  assert.equal(board.complete(b.id).id, b.id);
  assert.equal(board.size(), 2);
  assert.equal(board.complete('não-existe'), null);

  assert.equal(board.clear().length, 2);
  assert.equal(board.size(), 0);
});

test('TaskBoard: restauro não repete identificadores', () => {
  const board = new TaskBoard();
  board.add(Priority.HIGH, 0, 0);
  board.add(Priority.LOW, 0, 0);
  const restored = TaskBoard.fromJSON({ nextId: 1, tasks: board.toJSON().tasks });
  const created = restored.add(Priority.MEDIUM, 0, 0);
  assert.equal(created.id, 't3');
});

test('TaskBoard: ignora tarefas inválidas ao restaurar', () => {
  const restored = TaskBoard.fromJSON({ tasks: [{ id: 't1', priority: 'URGENTE' }, null, { id: 't2', priority: 'LOW', x: 0.5, y: 0.5 }] });
  assert.equal(restored.size(), 1);
});

test('AppState: guardar e restaurar mantém tudo', () => {
  const state = AppState.createDefault();
  state.counter.increment();
  state.board.add(Priority.HIGH, 0.4, 0.6);
  state.timer.setMinutes(25);
  state.setCurrentScreen(2);

  const restored = AppState.fromJSON(JSON.parse(JSON.stringify(state.toJSON())), 0);
  assert.equal(restored.counter.getValue(), 1);
  assert.equal(restored.board.size(), 1);
  assert.equal(restored.timer.getMinutes(), 25);
  assert.equal(restored.currentScreen, 2);
});

test('AppState: versão desconhecida ou dados corrompidos dão o estado inicial', () => {
  assert.equal(AppState.fromJSON({ version: 99 }, 0).counter.getValue(), 0);
  assert.equal(AppState.fromJSON(null, 0).currentScreen, 0);
  assert.equal(AppState.fromJSON({ version: 1, currentScreen: 7 }, 0).currentScreen, 2);
});

test('LocalStorageRepository: guarda, carrega e tolera erros', () => {
  const memory = new Map();
  const fakeStorage = {
    getItem: (k) => (memory.has(k) ? memory.get(k) : null),
    setItem: (k, v) => memory.set(k, v),
  };
  const repo = new LocalStorageRepository('test', fakeStorage);
  assert.equal(repo.load(), null);
  repo.save({ a: 1 });
  assert.deepEqual(repo.load(), { a: 1 });

  memory.set('test', '{corrompido');
  assert.equal(repo.load(), null);

  const brokenStorage = { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('cheio'); } };
  const brokenRepo = new LocalStorageRepository('x', brokenStorage);
  assert.equal(brokenRepo.load(), null);
  assert.doesNotThrow(() => brokenRepo.save({}));

  assert.ok(repo instanceof StateRepository, 'implementa o contrato');
});
