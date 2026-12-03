/**
 * Camada: Apresentação
 *
 * Calcula todas as medidas do ecrã em proporção ao tamanho da janela
 * (nunca em píxeis fixos), para a app ser responsiva (RNF04).
 * É recalculado sempre que a janela muda de tamanho.
 */
class Layout {
  /**
   * @param {number} width largura do canvas
   * @param {number} height altura do canvas
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;

    // Unidade base: a largura útil, limitada para que em tablets e computadores
    // a app mantenha as proporções de um telemóvel na vertical.
    this.unit = Math.min(width, height * 0.6);
    this.centerX = width / 2;
    this.centerY = height / 2;
    this.margin = this.unit * 0.08;

    // Números grandes (temporizador e contador)
    this.bigNumberSize = this.unit * 0.36;
    this.clockNumberSize = this.unit * 0.24; // "mm:ss" é mais largo

    // Indicador de 3 pontos, na margem inferior (Lei 6, Contexto)
    this.dotRadius = Math.max(3, this.unit * 0.011);
    this.dotGap = this.dotRadius * 4;
    this.indicatorY = height - this.unit * 0.07;

    // Organizador: botões de criação (que são também a legenda) e área das tarefas
    this.buttonBaseRadius = this.unit * 0.075;
    this.buttonSpacing = this.unit * 0.2;
    this.buttonsY = height - this.unit * 0.24;
    this.separatorY = this.buttonsY - this.buttonBaseRadius - this.unit * 0.06;
    this.taskBaseRadius = this.unit * 0.1;
    this.taskArea = {
      x: this.margin,
      y: this.margin,
      w: width - 2 * this.margin,
      h: Math.max(this.taskBaseRadius * 2, this.separatorY - this.margin * 1.5),
    };
  }

  /**
   * Converte uma posição normalizada de tarefa (0–1) em píxeis.
   * A margem interior garante que mesmo a maior tarefa fica dentro da área.
   * @param {number} nx
   * @param {number} ny
   * @returns {{x: number, y: number}}
   */
  taskToPixels(nx, ny) {
    const r = this.taskBaseRadius;
    const area = this.taskArea;
    return {
      x: area.x + r + nx * Math.max(0, area.w - 2 * r),
      y: area.y + r + ny * Math.max(0, area.h - 2 * r),
    };
  }

  /**
   * Operação inversa de taskToPixels, com limite a [0, 1].
   * @param {number} px
   * @param {number} py
   * @returns {{x: number, y: number}}
   */
  pixelsToTask(px, py) {
    const r = this.taskBaseRadius;
    const area = this.taskArea;
    const usableW = Math.max(1, area.w - 2 * r);
    const usableH = Math.max(1, area.h - 2 * r);
    const clamp = (v) => Math.min(1, Math.max(0, v));
    return {
      x: clamp((px - area.x - r) / usableW),
      y: clamp((py - area.y - r) / usableH),
    };
  }

  /**
   * Raio usado para detetar toques: nunca inferior a metade da área mínima de toque,
   * mesmo que o círculo desenhado seja mais pequeno (RNF07).
   * @param {number} visualRadius
   * @returns {number}
   */
  static hitRadius(visualRadius) {
    return Math.max(visualRadius, Theme.minTouchTarget / 2);
  }
}
