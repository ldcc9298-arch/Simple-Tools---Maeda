/**
 * Camada: Aplicação
 *
 * Estado completo da app: as três ferramentas e o ecrã atual.
 * É o único objeto que é guardado e restaurado, o que mantém a persistência
 * num só sítio (Lei 2, Organizar).
 */
class AppState {
  static SCREEN_COUNT = 3;
  static SCHEMA_VERSION = 1; // permite migrar dados guardados se o formato mudar

  /**
   * @param {object} parts
   * @param {Timer} parts.timer
   * @param {Counter} parts.counter
   * @param {TaskBoard} parts.board
   * @param {number} [parts.currentScreen] índice do ecrã (0 temporizador, 1 contador, 2 organizador)
   */
  constructor({ timer, counter, board, currentScreen = 0 }) {
    this.timer = timer;
    this.counter = counter;
    this.board = board;
    this.currentScreen = AppState.clampScreen(currentScreen);
  }

  /** @returns {AppState} estado inicial da primeira utilização */
  static createDefault() {
    return new AppState({ timer: new Timer(), counter: new Counter(), board: new TaskBoard() });
  }

  /**
   * @param {number} index
   * @returns {number} índice válido entre 0 e SCREEN_COUNT - 1
   */
  static clampScreen(index) {
    const number = Math.round(Number(index));
    if (!Number.isFinite(number)) return 0;
    return Math.min(AppState.SCREEN_COUNT - 1, Math.max(0, number));
  }

  /** @param {number} index */
  setCurrentScreen(index) {
    this.currentScreen = AppState.clampScreen(index);
  }

  /** @returns {object} representação simples, pronta para JSON */
  toJSON() {
    return {
      version: AppState.SCHEMA_VERSION,
      currentScreen: this.currentScreen,
      timer: this.timer.toJSON(),
      counter: this.counter.toJSON(),
      board: this.board.toJSON(),
    };
  }

  /**
   * Restaura o estado a partir de dados guardados.
   * Qualquer problema (dados em falta, corrompidos ou de outra versão)
   * resulta no estado inicial: a app abre sempre.
   * @param {object|null} data
   * @param {number} now instante atual em ms
   * @returns {AppState}
   */
  static fromJSON(data, now) {
    if (!data || data.version !== AppState.SCHEMA_VERSION) return AppState.createDefault();
    try {
      return new AppState({
        timer: Timer.fromJSON(data.timer, now),
        counter: Counter.fromJSON(data.counter),
        board: TaskBoard.fromJSON(data.board),
        currentScreen: data.currentScreen,
      });
    } catch (error) {
      return AppState.createDefault();
    }
  }
}
