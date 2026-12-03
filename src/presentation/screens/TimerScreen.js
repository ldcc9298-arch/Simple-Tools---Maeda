/**
 * Camada: Apresentação
 *
 * Ecrã do temporizador (RF05–RF11).
 * - Arrastar na vertical (em repouso): define os minutos. A área colorida segue o dedo:
 *   o ecrã inteiro corresponde a 60 minutos (manipulação direta).
 * - Tocar: iniciar / pausar / retomar / dispensar o aviso de fim.
 * - Pressão longa: reiniciar.
 */
class TimerScreen extends Screen {
  /**
   * @param {Timer} timer
   * @param {object} options ver Screen
   */
  constructor(timer, options) {
    super(options);
    this.timer = timer;
    this.dragStartMinutes = null; // minutos no início do arrasto (null = arrasto ignorado)
  }

  update() {
    // Se o tempo acabou, o estado passa a FINISHED e guardamos.
    if (this.timer.update(this.clock())) this.notifyChange();
  }

  onTap() {
    this.timer.toggle(this.clock());
    this.notifyChange();
  }

  onDragStart() {
    // Só em repouso: a correr ou em pausa o arrasto é ignorado (D35).
    this.dragStartMinutes = this.timer.getState() === TimerState.IDLE ? this.timer.getMinutes() : null;
  }

  onDrag(dx, dy) {
    if (this.dragStartMinutes === null) return;
    // Para cima (dy negativo) soma minutos; a altura total do ecrã equivale a 60 minutos.
    const deltaMinutes = (-dy / this.layout.height) * Timer.MAX_MINUTES;
    this.timer.setMinutes(this.dragStartMinutes + deltaMinutes);
  }

  onDragEnd() {
    if (this.dragStartMinutes !== null) this.notifyChange();
    this.dragStartMinutes = null;
  }

  onLongPress() {
    this.timer.reset();
    this.notifyChange();
  }

  /** @returns {number} coordenada y do topo da área colorida */
  getAreaTop() {
    const fullMs = Timer.MAX_MINUTES * Timer.MS_PER_MINUTE;
    const ratio = this.timer.getRemainingMs(this.clock()) / fullMs;
    return this.layout.height * (1 - ratio);
  }

  indicatorOnAccent() {
    const state = this.timer.getState();
    if (state === TimerState.FINISHED) return true;
    return this.getAreaTop() < this.layout.indicatorY - this.layout.dotRadius;
  }

  needsAttention() {
    return this.timer.getState() === TimerState.FINISHED;
  }

  getAccentColor() {
    return Theme.colors.petrol;
  }

  draw() {
    const { width, height } = this.layout;
    const state = this.timer.getState();
    const now = this.clock();

    noStroke();
    fill(Theme.colors.background);
    rect(0, 0, width, height);

    if (state === TimerState.FINISHED) {
      // Aviso de fim só visual (D24): o ecrã inteiro pulsa e um anel expande-se do centro.
      // A opacidade mínima é alta para o número em creme continuar legível.
      const pulse = (Math.sin(now / 250) + 1) / 2;
      const accent = color(Theme.colors.petrol);
      accent.setAlpha(200 + pulse * 55);
      fill(accent);
      rect(0, 0, width, height);

      const wave = (now % 1200) / 1200; // 0 → 1 a cada 1,2 s
      const ring = color(Theme.colors.background);
      ring.setAlpha(120 * (1 - wave));
      noFill();
      stroke(ring);
      strokeWeight(this.layout.unit * 0.02);
      circle(this.layout.centerX, this.layout.centerY, this.layout.unit * (0.6 + wave * 0.9));

      this.drawNumber('00:00', this.layout.clockNumberSize, height); // todo o número em creme
      return;
    }

    // Área de tempo: sobe a partir da base, proporcional ao tempo que falta.
    const areaTop = this.getAreaTop();
    const accent = color(Theme.colors.petrol);
    accent.setAlpha(state === TimerState.PAUSED ? 140 : 230);
    fill(accent);
    rect(0, areaTop, width, height - areaTop);

    const label = state === TimerState.IDLE
      ? String(this.timer.getMinutes())
      : TimerScreen.formatClock(this.timer.getRemainingMs(now));
    const size = state === TimerState.IDLE ? this.layout.bigNumberSize : this.layout.clockNumberSize;
    this.drawNumber(label, size, height - areaTop);
    this.drawStateGlyph(state, size, areaTop);
  }

  /**
   * Desenha o número com a cor invertida na parte que fica sobre a área colorida,
   * para manter o contraste em qualquer posição (RNF08).
   * @param {string} label
   * @param {number} size tamanho da letra
   * @param {number} accentHeight altura da área colorida a partir da base
   */
  drawNumber(label, size, accentHeight) {
    const { centerX, centerY, width, height } = this.layout;
    textFont(Theme.fontFamily);
    textAlign(CENTER, CENTER);
    textSize(size);
    noStroke();

    fill(Theme.colors.ink);
    text(label, centerX, centerY);

    // Recorte (clip) da área colorida, usando diretamente o contexto do canvas.
    const ctx = drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, height - accentHeight, width, accentHeight);
    ctx.clip();
    fill(Theme.colors.background);
    text(label, centerX, centerY);
    ctx.restore();
  }

  /**
   * Pequeno símbolo por baixo do número: "play" em repouso e "pausa" em pausa.
   * São formas, não texto, e ajudam a perceber o que um toque vai fazer (Lei 4).
   */
  drawStateGlyph(state, numberSize, areaTop) {
    if (state === TimerState.RUNNING) return;
    const { centerX, centerY, unit } = this.layout;
    const y = centerY + numberSize * 0.75;
    const s = unit * 0.035;
    const onAccent = areaTop < y;
    const glyphColor = color(onAccent ? Theme.colors.background : Theme.colors.ink);
    glyphColor.setAlpha(140);
    fill(glyphColor);
    noStroke();

    if (state === TimerState.IDLE) {
      triangle(centerX - s * 0.7, y - s, centerX - s * 0.7, y + s, centerX + s, y);
    } else if (state === TimerState.PAUSED) {
      rect(centerX - s * 0.8, y - s, s * 0.55, s * 2, s * 0.15);
      rect(centerX + s * 0.25, y - s, s * 0.55, s * 2, s * 0.15);
    }
  }

  /**
   * Formata milissegundos como "mm:ss" (arredondado para cima, para mostrar 00:00 só no fim).
   * @param {number} ms
   * @returns {string}
   */
  static formatClock(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
}
