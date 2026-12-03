/**
 * Camada: Apresentação
 *
 * Ecrã do organizador visual (RF16–RF22).
 * - Três botões na base criam tarefas de prioridade alta, média ou baixa.
 *   Os botões são também a legenda das prioridades (D19; Leis 1 e 10).
 * - Tocar numa tarefa: conclui-a (desfaz-se em partículas).
 * - Arrastar uma tarefa: muda-a de sítio.
 * - Pressão longa no fundo: limpa todas as tarefas.
 */
class OrganizerScreen extends Screen {
  static APPEAR_MS = 350;
  static PLACEMENT_ATTEMPTS = 40;

  /**
   * @param {TaskBoard} board
   * @param {object} options ver Screen
   */
  constructor(board, options) {
    super(options);
    this.board = board;
    this.particles = new ParticleBurst();
    this.appearing = new Map(); // id da tarefa → idade da animação de entrada (ms)
    this.drag = null; // { id, offsetX, offsetY } enquanto uma tarefa é arrastada
  }

  update(deltaMs) {
    this.particles.update(deltaMs);
    this.appearing.forEach((age, id) => {
      const next = age + deltaMs;
      if (next >= OrganizerScreen.APPEAR_MS) this.appearing.delete(id);
      else this.appearing.set(id, next);
    });
  }

  // ---------------------------------------------------------------- geometria

  /** @returns {number} raio visual de uma prioridade (tarefas) */
  taskRadius(priority) {
    return this.layout.taskBaseRadius * Theme.prioritySize[priority];
  }

  /** @returns {Array<{priority:string, x:number, y:number, r:number}>} botões de criação */
  getButtons() {
    const { centerX, buttonsY, buttonSpacing, buttonBaseRadius } = this.layout;
    return PRIORITY_ORDER.map((priority, i) => ({
      priority,
      x: centerX + (i - 1) * buttonSpacing,
      y: buttonsY,
      r: buttonBaseRadius * Theme.prioritySize[priority],
    }));
  }

  /** @returns {object|null} botão no ponto (x, y) */
  buttonAt(x, y) {
    return this.getButtons().find((b) => Math.hypot(x - b.x, y - b.y) <= Layout.hitRadius(b.r)) || null;
  }

  /** @returns {Task|null} tarefa no ponto (x, y); a que está por cima tem prioridade */
  taskAt(x, y) {
    const tasks = this.board.getTasks();
    for (let i = tasks.length - 1; i >= 0; i--) {
      const task = tasks[i];
      const p = this.layout.taskToPixels(task.x, task.y);
      if (Math.hypot(x - p.x, y - p.y) <= Layout.hitRadius(this.taskRadius(task.priority))) return task;
    }
    return null;
  }

  /**
   * Procura uma posição livre para uma nova tarefa, sem sobrepor as existentes.
   * Se não encontrar, usa a última tentativa (as tarefas podem tocar-se).
   * @returns {{x:number, y:number}} posição normalizada
   */
  findFreeSpot(priority) {
    const radius = this.taskRadius(priority);
    const gap = this.layout.unit * 0.02;
    const existing = this.board.getTasks().map((task) => ({
      ...this.layout.taskToPixels(task.x, task.y),
      r: this.taskRadius(task.priority),
    }));

    let candidate = { x: 0.5, y: 0.5 };
    for (let attempt = 0; attempt < OrganizerScreen.PLACEMENT_ATTEMPTS; attempt++) {
      candidate = { x: Math.random(), y: Math.random() };
      const p = this.layout.taskToPixels(candidate.x, candidate.y);
      const overlaps = existing.some((e) => Math.hypot(p.x - e.x, p.y - e.y) < radius + e.r + gap);
      if (!overlaps) break;
    }
    return candidate;
  }

  // ------------------------------------------------------------------ gestos

  onTap(x, y) {
    const button = this.buttonAt(x, y);
    if (button) {
      if (this.board.isFull()) return; // botões esbatidos não respondem (D31)
      const spot = this.findFreeSpot(button.priority);
      const task = this.board.add(button.priority, spot.x, spot.y);
      this.appearing.set(task.id, 0);
      this.notifyChange();
      return;
    }

    const task = this.taskAt(x, y);
    if (task) {
      const p = this.layout.taskToPixels(task.x, task.y);
      this.particles.spawn(p.x, p.y, Theme.priorityColor[task.priority], this.taskRadius(task.priority));
      this.board.complete(task.id);
      this.notifyChange();
    }
  }

  capturesDragAt(x, y) {
    return this.taskAt(x, y) !== null; // sobre uma tarefa, arrastar é sempre "mover" (D34)
  }

  onDragStart(x, y) {
    const task = this.taskAt(x, y);
    if (!task) return;
    const p = this.layout.taskToPixels(task.x, task.y);
    this.board.bringToFront(task.id);
    this.drag = { id: task.id, offsetX: x - p.x, offsetY: y - p.y };
  }

  onDrag(dx, dy, x, y) {
    if (!this.drag) return;
    const target = this.layout.pixelsToTask(x - this.drag.offsetX, y - this.drag.offsetY);
    this.board.move(this.drag.id, target.x, target.y);
  }

  onDragEnd() {
    if (this.drag) this.notifyChange();
    this.drag = null;
  }

  allowsLongPressAt(x, y) {
    // Só no fundo e só se houver algo para limpar.
    return this.board.size() > 0 && !this.taskAt(x, y) && !this.buttonAt(x, y);
  }

  onLongPress() {
    this.board.clear().forEach((task) => {
      const p = this.layout.taskToPixels(task.x, task.y);
      this.particles.spawn(p.x, p.y, Theme.priorityColor[task.priority], this.taskRadius(task.priority));
    });
    this.appearing.clear();
    this.notifyChange();
  }

  getAccentColor() {
    return Theme.colors.ink;
  }

  // ----------------------------------------------------------------- desenho

  draw() {
    const { width, height, unit, separatorY, margin } = this.layout;
    noStroke();
    fill(Theme.colors.background);
    rect(0, 0, width, height);

    // Tarefas (a última da lista fica por cima).
    this.board.getTasks().forEach((task) => {
      const p = this.layout.taskToPixels(task.x, task.y);
      const age = this.appearing.get(task.id);
      const scale = age === undefined ? 1 : OrganizerScreen.easeOutBack(age / OrganizerScreen.APPEAR_MS);
      const lifted = this.drag && this.drag.id === task.id ? 1.08 : 1; // a tarefa "levanta" ao ser arrastada
      noStroke();
      fill(Theme.priorityColor[task.priority]);
      circle(p.x, p.y, 2 * this.taskRadius(task.priority) * scale * lifted);
    });

    this.particles.draw();

    // Separador discreto entre a área das tarefas e os botões.
    const lineColor = color(Theme.colors.ink);
    lineColor.setAlpha(30);
    stroke(lineColor);
    strokeWeight(Math.max(1, unit * 0.004));
    line(margin * 1.5, separatorY, width - margin * 1.5, separatorY);

    // Botões / legenda: esbatidos quando o organizador está cheio.
    noStroke();
    const full = this.board.isFull();
    this.getButtons().forEach((b) => {
      const c = color(Theme.priorityColor[b.priority]);
      c.setAlpha(full ? 70 : 255);
      fill(c);
      circle(b.x, b.y, 2 * b.r);
    });
  }

  /**
   * Curva de animação com um pequeno "ressalto" no fim.
   * @param {number} t progresso de 0 a 1
   * @returns {number}
   */
  static easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const x = Math.min(1, Math.max(0, t));
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
}
