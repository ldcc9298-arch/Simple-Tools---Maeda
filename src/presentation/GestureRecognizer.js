/**
 * Camada: Apresentação
 *
 * Transforma os eventos "dedo pousa / move / levanta" em gestos com significado:
 * toque, pressão longa e arrasto (com o eixo dominante já decidido).
 * Segue o fluxograma de docs/architecture.md §5 e os limiares da decisão D33.
 *
 * Não sabe nada sobre ecrãs: limita-se a avisar quem o usa através de callbacks.
 */
class GestureRecognizer {
  static TAP_MAX_MS = 300;
  static LONG_PRESS_MS = 700;
  static MOVE_TOLERANCE_PX = 10;

  /**
   * @param {object} handlers
   * @param {(x:number, y:number) => void} handlers.onTap
   * @param {(x:number, y:number) => void} handlers.onLongPress
   * @param {(x:number, y:number) => boolean} handlers.canLongPressAt indica se há pressão longa naquele ponto
   * @param {(x:number, y:number, axis:string) => void} handlers.onDragStart
   * @param {(dx:number, dy:number, x:number, y:number) => void} handlers.onDrag
   * @param {(dx:number, dy:number) => void} handlers.onDragEnd
   */
  constructor(handlers) {
    this.handlers = handlers;
    this.reset();
  }

  /** Limpa o estado do gesto atual. */
  reset() {
    this.active = false; // há um dedo pousado
    this.dragging = false; // o dedo já se moveu além da tolerância
    this.longPressFired = false;
    this.axis = null; // 'horizontal' ou 'vertical', fixado no início do arrasto
    this.startX = 0;
    this.startY = 0;
    this.startTime = 0;
  }

  /** O dedo pousou. */
  pointerDown(x, y, time) {
    if (this.active) return; // ignora segundos dedos: a app usa apenas um
    this.reset();
    this.active = true;
    this.startX = x;
    this.startY = y;
    this.startTime = time;
  }

  /** O dedo moveu-se. */
  pointerMove(x, y) {
    if (!this.active || this.longPressFired) return;
    const dx = x - this.startX;
    const dy = y - this.startY;

    if (!this.dragging) {
      if (Math.hypot(dx, dy) <= GestureRecognizer.MOVE_TOLERANCE_PX) return;
      // O primeiro eixo dominante fica "preso" até ao fim do gesto.
      this.dragging = true;
      this.axis = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
      this.handlers.onDragStart(this.startX, this.startY, this.axis);
    }
    this.handlers.onDrag(dx, dy, x, y);
  }

  /** O dedo levantou. */
  pointerUp(x, y, time) {
    if (!this.active) return;
    if (this.dragging) {
      this.handlers.onDragEnd(x - this.startX, y - this.startY);
    } else if (!this.longPressFired && time - this.startTime < GestureRecognizer.TAP_MAX_MS) {
      this.handlers.onTap(this.startX, this.startY);
    }
    this.reset();
  }

  /**
   * Chamado em cada frame: deteta a pressão longa mesmo sem eventos novos.
   * @param {number} time instante atual em ms
   */
  update(time) {
    if (!this.active || this.dragging || this.longPressFired) return;
    if (time - this.startTime >= GestureRecognizer.LONG_PRESS_MS) {
      this.longPressFired = true;
      if (this.handlers.canLongPressAt(this.startX, this.startY)) {
        this.handlers.onLongPress(this.startX, this.startY);
      }
    }
  }

  /**
   * Progresso da pressão longa (0 a 1), para desenhar o anel (decisão D32).
   * @param {number} time
   * @returns {number}
   */
  getLongPressProgress(time) {
    if (!this.active || this.dragging || this.longPressFired) return 0;
    return Math.min(1, (time - this.startTime) / GestureRecognizer.LONG_PRESS_MS);
  }

  /** @returns {{x:number, y:number}} ponto onde o gesto começou */
  getStartPoint() {
    return { x: this.startX, y: this.startY };
  }
}
