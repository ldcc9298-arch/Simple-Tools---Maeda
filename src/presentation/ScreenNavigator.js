/**
 * Camada: Apresentação
 *
 * Gere os três ecrãs e a passagem entre eles por deslize horizontal (RF01).
 * Encaminha cada gesto para o ecrã certo, segundo as regras de desambiguação
 * de docs/requirements.md §5.
 */
class ScreenNavigator {
  static SWIPE_MIN_PX = 60; // D33
  static EDGE_RESISTANCE = 0.3; // nas extremidades o ecrã move-se menos e regressa
  static SETTLED_PX = 8; // abaixo deste deslocamento a transição já não impede toques

  /**
   * @param {Screen[]} screens
   * @param {number} initialIndex
   * @param {(index:number) => void} onIndexChange chamado quando se muda de ferramenta
   */
  constructor(screens, initialIndex, onIndexChange) {
    this.screens = screens;
    this.index = Math.min(screens.length - 1, Math.max(0, initialIndex));
    this.onIndexChange = onIndexChange || (() => {});
    this.offset = 0; // deslocamento horizontal do ecrã atual (px)
    this.mode = null; // 'swipe' ou 'screen' durante um arrasto
    this.layout = null;
  }

  /** @param {Layout} layout */
  setLayout(layout) {
    this.layout = layout;
    this.offset = 0;
    this.screens.forEach((screen) => screen.setLayout(layout));
  }

  /** @returns {Screen} */
  current() {
    return this.screens[this.index];
  }

  /** @returns {boolean} true quando não há transição em curso */
  isSettled() {
    return this.mode !== 'swipe' && Math.abs(this.offset) < ScreenNavigator.SETTLED_PX;
  }

  // ------------------------------------------------------------------ gestos

  handleTap(x, y) {
    if (!this.isSettled()) return;
    this.current().onTap(x, y);
  }

  canLongPressAt(x, y) {
    return this.isSettled() && this.current().allowsLongPressAt(x, y);
  }

  handleLongPress(x, y) {
    this.current().onLongPress(x, y);
  }

  handleDragStart(x, y, axis) {
    const screen = this.current();
    if (screen.capturesDragAt(x, y)) {
      this.mode = 'screen'; // ex.: mover uma tarefa, em qualquer direção (D34)
    } else if (axis === 'horizontal') {
      this.mode = 'swipe';
      return;
    } else {
      this.mode = 'screen'; // arrasto vertical: ajustar / −1
    }
    screen.onDragStart(x, y, axis);
  }

  handleDrag(dx, dy, x, y) {
    if (this.mode === 'swipe') {
      const hasNeighbor = dx < 0 ? this.index < this.screens.length - 1 : this.index > 0;
      this.offset = hasNeighbor ? dx : dx * ScreenNavigator.EDGE_RESISTANCE;
    } else if (this.mode === 'screen') {
      this.current().onDrag(dx, dy, x, y);
    }
  }

  handleDragEnd(dx, dy) {
    if (this.mode === 'swipe') {
      const direction = dx < 0 ? 1 : -1; // dedo para a esquerda → ecrã seguinte
      const target = this.index + direction;
      if (Math.abs(dx) > ScreenNavigator.SWIPE_MIN_PX && target >= 0 && target < this.screens.length) {
        this.index = target;
        // O novo ecrã começa onde estava (ao lado) e anima até ao centro.
        this.offset = dx + direction * this.layout.width;
        this.onIndexChange(this.index);
      }
      // Caso contrário, o ecrã regressa à posição (o offset anima até 0).
    } else if (this.mode === 'screen') {
      this.current().onDragEnd(dx, dy);
    }
    this.mode = null;
  }

  // -------------------------------------------------------- ciclo de desenho

  /** @param {number} deltaMs */
  update(deltaMs) {
    this.screens.forEach((screen) => screen.update(deltaMs));

    if (this.mode !== 'swipe' && this.offset !== 0) {
      // Aproximação suave ao centro, independente da taxa de frames.
      this.offset *= Math.pow(0.00001, deltaMs / 1000);
      if (Math.abs(this.offset) < 0.5) this.offset = 0;
    }
  }

  draw() {
    const width = this.layout.width;
    this.drawScreenAt(this.index, this.offset);
    if (this.offset > 0 && this.index > 0) this.drawScreenAt(this.index - 1, this.offset - width);
    if (this.offset < 0 && this.index < this.screens.length - 1) this.drawScreenAt(this.index + 1, this.offset + width);
  }

  drawScreenAt(index, x) {
    push();
    translate(x, 0);
    this.screens[index].draw();
    pop();
  }
}
