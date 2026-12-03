/**
 * Camada: Apresentação
 *
 * Classe base (abstrata) dos três ecrãs. Define a mesma "linguagem" de gestos
 * para todas as ferramentas (Lei 4, Aprender): cada subclasse decide o que
 * significa um toque, um arrasto ou uma pressão longa no seu contexto.
 *
 * As coordenadas recebidas são sempre relativas ao próprio ecrã.
 */
class Screen {
  /**
   * @param {object} options
   * @param {() => void} options.onChange chamado quando os dados mudam (para guardar)
   * @param {() => number} [options.clock] relógio em ms (injetável para testes)
   */
  constructor({ onChange, clock = () => Date.now() }) {
    if (new.target === Screen) {
      throw new Error('Screen é abstrata: use TimerScreen, CounterScreen ou OrganizerScreen');
    }
    this.onChange = onChange || (() => {});
    this.clock = clock;
    this.layout = null;
  }

  /** @param {Layout} layout novas medidas (ao abrir ou ao redimensionar) */
  setLayout(layout) {
    this.layout = layout;
  }

  /** Avisa que os dados mudaram (Observer: quem criou o ecrã decide guardar). */
  notifyChange() {
    this.onChange();
  }

  /**
   * Atualiza animações e lógica dependente do tempo. Chamado em cada frame,
   * mesmo quando o ecrã não está visível.
   * @param {number} deltaMs tempo desde o último frame
   */
  update(deltaMs) {}

  /** Desenha o ecrã com origem no canto superior esquerdo. */
  draw() {}

  /** Toque rápido. */
  onTap(x, y) {}

  /** Início de um arrasto que este ecrã aceitou. */
  onDragStart(x, y, axis) {}

  /** Arrasto em curso (dx, dy desde o início). */
  onDrag(dx, dy, x, y) {}

  /** Fim do arrasto. */
  onDragEnd(dx, dy) {}

  /** Pressão longa (ação de "recomeçar"). */
  onLongPress(x, y) {}

  /**
   * Indica se um arrasto que começa neste ponto pertence ao ecrã em qualquer
   * direção (ex.: mover uma tarefa), em vez de servir para mudar de ferramenta.
   * @returns {boolean}
   */
  capturesDragAt(x, y) {
    return false;
  }

  /** @returns {boolean} se a pressão longa tem efeito neste ponto */
  allowsLongPressAt(x, y) {
    return true;
  }

  /** @returns {boolean} se o indicador de pontos está sobre uma área de cor (para inverter a cor) */
  indicatorOnAccent() {
    return false;
  }

  /** @returns {boolean} se a ferramenta precisa de atenção (ex.: temporizador terminou) */
  needsAttention() {
    return false;
  }

  /** @returns {string} cor de destaque do ecrã (anel de pressão longa e alertas) */
  getAccentColor() {
    return Theme.colors.ink;
  }
}
