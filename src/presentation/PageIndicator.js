/**
 * Camada: Apresentação
 *
 * Indicador discreto de 3 pontos na margem inferior (RF02; Lei 6, Contexto).
 * O ponto de uma ferramenta que precisa de atenção (temporizador terminado
 * noutro ecrã) pulsa na cor de destaque dessa ferramenta.
 */
class PageIndicator {
  /**
   * @param {Layout} layout
   * @param {number} activeIndex ecrã atual
   * @param {Screen[]} screens
   * @param {boolean} onAccent true se os pontos estão sobre uma área de cor
   * @param {number} time instante atual em ms (para a pulsação)
   */
  static draw(layout, activeIndex, screens, onAccent, time) {
    const { centerX, indicatorY, dotRadius, dotGap } = layout;
    const baseColor = onAccent ? Theme.colors.background : Theme.colors.ink;
    const firstX = centerX - ((screens.length - 1) * dotGap) / 2;

    noStroke();
    screens.forEach((screen, i) => {
      const x = firstX + i * dotGap;
      const isActive = i === activeIndex;

      if (!isActive && screen.needsAttention()) {
        const pulse = (Math.sin(time / 200) + 1) / 2;
        fill(screen.getAccentColor());
        circle(x, indicatorY, dotRadius * 2 * (1.2 + pulse * 0.8));
        return;
      }

      const c = color(baseColor);
      c.setAlpha(isActive ? 255 : 80);
      fill(c);
      circle(x, indicatorY, dotRadius * 2 * (isActive ? 1.25 : 1));
    });
  }
}
