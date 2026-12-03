/**
 * Camada: Apresentação
 *
 * Anel que se preenche à volta do dedo durante uma pressão longa (D32).
 * Mostra que uma ação de "recomeçar" está prestes a acontecer e que
 * levantar o dedo antes do fim a cancela (Lei 8, Confiança).
 */
class LongPressRing {
  static SHOW_AFTER = 0.2; // só aparece após 20 % do tempo, para não piscar em toques normais

  /**
   * @param {number} x
   * @param {number} y
   * @param {number} progress 0 a 1
   * @param {string} hexColor
   * @param {Layout} layout
   */
  static draw(x, y, progress, hexColor, layout) {
    if (progress < LongPressRing.SHOW_AFTER) return;
    const t = (progress - LongPressRing.SHOW_AFTER) / (1 - LongPressRing.SHOW_AFTER);
    const radius = Math.max(Theme.minTouchTarget, layout.unit * 0.14);

    // Trilho de fundo
    const track = color(hexColor);
    track.setAlpha(50);
    noFill();
    stroke(track);
    strokeWeight(layout.unit * 0.014);
    circle(x, y, radius * 2);

    // Progresso, no sentido dos ponteiros do relógio a partir do topo
    const c = color(hexColor);
    c.setAlpha(230);
    stroke(c);
    strokeCap(ROUND);
    arc(x, y, radius * 2, radius * 2, -HALF_PI, -HALF_PI + TWO_PI * t);
  }
}
