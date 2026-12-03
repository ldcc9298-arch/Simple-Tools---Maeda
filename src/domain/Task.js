/**
 * Camada: Domínio
 *
 * Uma tarefa do organizador. Não tem nome (a app não usa texto, ver decisão D16):
 * é definida apenas pela prioridade e pela posição.
 *
 * A posição é normalizada (0 a 1 em cada eixo), para não depender do tamanho
 * do ecrã: a apresentação converte-a em píxeis.
 */
class Task {
  /**
   * @param {string} id identificador único
   * @param {string} priority valor de Priority
   * @param {number} x posição horizontal normalizada (0–1)
   * @param {number} y posição vertical normalizada (0–1)
   */
  constructor(id, priority, x, y) {
    if (!isValidPriority(priority)) {
      throw new Error(`Prioridade inválida: ${priority}`);
    }
    this.id = id;
    this.priority = priority;
    this.x = Task.clamp01(x);
    this.y = Task.clamp01(y);
  }

  /**
   * Limita um valor ao intervalo [0, 1].
   * @param {number} value
   * @returns {number}
   */
  static clamp01(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0.5;
    return Math.min(1, Math.max(0, number));
  }

  /**
   * Muda a tarefa de sítio.
   * @param {number} x
   * @param {number} y
   */
  moveTo(x, y) {
    this.x = Task.clamp01(x);
    this.y = Task.clamp01(y);
  }

  /** @returns {object} */
  toJSON() {
    return { id: this.id, priority: this.priority, x: this.x, y: this.y };
  }

  /**
   * @param {object} data
   * @returns {Task|null} null se os dados forem inválidos
   */
  static fromJSON(data) {
    if (!data || typeof data.id !== 'string' || !isValidPriority(data.priority)) return null;
    return new Task(data.id, data.priority, data.x, data.y);
  }
}
