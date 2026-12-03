/**
 * Camada: Domínio
 *
 * Conjunto de tarefas do organizador, com um limite máximo (decisão D31).
 * A ordem da lista é também a ordem de desenho: a última tarefa fica por cima.
 */
class TaskBoard {
  static MAX_TASKS = 12;

  constructor() {
    this.tasks = [];
    this.nextId = 1; // sequência simples e determinística para os identificadores
  }

  /** @returns {Task[]} cópia da lista (quem chama não pode alterar a original) */
  getTasks() {
    return this.tasks.slice();
  }

  /** @returns {number} */
  size() {
    return this.tasks.length;
  }

  /** @returns {boolean} true quando já não é possível criar tarefas */
  isFull() {
    return this.tasks.length >= TaskBoard.MAX_TASKS;
  }

  /**
   * Cria uma tarefa.
   * @param {string} priority valor de Priority
   * @param {number} x posição normalizada
   * @param {number} y posição normalizada
   * @returns {Task|null} a tarefa criada, ou null se o organizador estiver cheio
   */
  add(priority, x, y) {
    if (this.isFull()) return null;
    const task = new Task(`t${this.nextId}`, priority, x, y);
    this.nextId += 1;
    this.tasks.push(task);
    return task;
  }

  /**
   * @param {string} id
   * @returns {Task|undefined}
   */
  find(id) {
    return this.tasks.find((task) => task.id === id);
  }

  /**
   * Conclui (remove) uma tarefa.
   * @param {string} id
   * @returns {Task|null} a tarefa removida, ou null se não existir
   */
  complete(id) {
    const index = this.tasks.findIndex((task) => task.id === id);
    if (index === -1) return null;
    return this.tasks.splice(index, 1)[0];
  }

  /**
   * Move uma tarefa.
   * @param {string} id
   * @param {number} x
   * @param {number} y
   * @returns {boolean} true se a tarefa existe
   */
  move(id, x, y) {
    const task = this.find(id);
    if (!task) return false;
    task.moveTo(x, y);
    return true;
  }

  /**
   * Passa uma tarefa para o fim da lista, para ser desenhada por cima das outras
   * (usado quando o utilizador começa a arrastá-la).
   * @param {string} id
   */
  bringToFront(id) {
    const index = this.tasks.findIndex((task) => task.id === id);
    if (index === -1 || index === this.tasks.length - 1) return;
    const [task] = this.tasks.splice(index, 1);
    this.tasks.push(task);
  }

  /**
   * Remove todas as tarefas.
   * @returns {Task[]} as tarefas removidas (a apresentação usa-as para a animação)
   */
  clear() {
    const removed = this.tasks;
    this.tasks = [];
    return removed;
  }

  /** @returns {object} */
  toJSON() {
    return { nextId: this.nextId, tasks: this.tasks.map((task) => task.toJSON()) };
  }

  /**
   * @param {object} data
   * @returns {TaskBoard}
   */
  static fromJSON(data) {
    const board = new TaskBoard();
    if (!data || !Array.isArray(data.tasks)) return board;

    data.tasks
      .map((item) => Task.fromJSON(item))
      .filter((task) => task !== null)
      .slice(0, TaskBoard.MAX_TASKS)
      .forEach((task) => board.tasks.push(task));

    // Garante que os próximos identificadores não colidem com os existentes.
    const highestId = board.tasks.reduce((max, task) => {
      const number = parseInt(task.id.slice(1), 10);
      return Number.isFinite(number) ? Math.max(max, number) : max;
    }, 0);
    const savedNext = parseInt(data.nextId, 10);
    board.nextId = Math.max(highestId + 1, Number.isFinite(savedNext) ? savedNext : 1);
    return board;
  }
}
