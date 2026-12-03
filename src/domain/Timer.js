/**
 * Camada: Domínio
 *
 * Estados possíveis do temporizador (ver diagrama de estados em docs/architecture.md §4).
 */
const TimerState = Object.freeze({
  IDLE: 'IDLE', // em repouso: a duração pode ser ajustada
  RUNNING: 'RUNNING', // a contar
  PAUSED: 'PAUSED', // em pausa
  FINISHED: 'FINISHED', // terminou: aguarda um toque para voltar ao repouso
});

/**
 * Temporizador com máquina de estados explícita.
 *
 * Não usa p5.js nem lê o relógio: todos os métodos que dependem do tempo
 * recebem `now` (milissegundos, normalmente Date.now()). Isto torna a lógica
 * testável e permite que o temporizador continue certo depois de a página
 * ser fechada e reaberta, porque guardamos o instante de fim (`endAt`).
 */
class Timer {
  static MIN_MINUTES = 1;
  static MAX_MINUTES = 60;
  static DEFAULT_MINUTES = 5;
  static MS_PER_MINUTE = 60 * 1000;

  /**
   * @param {number} [minutes] duração inicial em minutos
   */
  constructor(minutes = Timer.DEFAULT_MINUTES) {
    this.durationMs = Timer.clampMinutes(minutes) * Timer.MS_PER_MINUTE;
    this.remainingMs = this.durationMs;
    this.endAt = null; // instante absoluto de fim, só definido enquanto está a correr
    this.state = TimerState.IDLE;
  }

  /**
   * Arredonda e limita os minutos ao intervalo permitido (1–60).
   * @param {number} minutes
   * @returns {number}
   */
  static clampMinutes(minutes) {
    const value = Number.isFinite(minutes) ? Math.round(minutes) : Timer.DEFAULT_MINUTES;
    return Math.min(Timer.MAX_MINUTES, Math.max(Timer.MIN_MINUTES, value));
  }

  /** @returns {string} estado atual (um dos valores de TimerState) */
  getState() {
    return this.state;
  }

  /** @returns {number} duração definida, em minutos inteiros */
  getMinutes() {
    return Math.round(this.durationMs / Timer.MS_PER_MINUTE);
  }

  /**
   * Define a duração. Só é permitido em repouso, para que o tempo
   * não seja alterado por acidente durante a contagem (Lei 8, Confiança).
   * @param {number} minutes
   * @returns {boolean} true se a duração mudou
   */
  setMinutes(minutes) {
    if (this.state !== TimerState.IDLE) return false;
    const newDuration = Timer.clampMinutes(minutes) * Timer.MS_PER_MINUTE;
    if (newDuration === this.durationMs) return false;
    this.durationMs = newDuration;
    this.remainingMs = newDuration;
    return true;
  }

  /**
   * Ação principal (um toque): inicia, pausa, retoma ou dispensa o aviso de fim.
   * @param {number} now instante atual em ms
   */
  toggle(now) {
    switch (this.state) {
      case TimerState.IDLE:
      case TimerState.PAUSED:
        this.endAt = now + this.remainingMs;
        this.state = TimerState.RUNNING;
        break;
      case TimerState.RUNNING:
        this.remainingMs = Math.max(0, this.endAt - now);
        this.endAt = null;
        this.state = TimerState.PAUSED;
        break;
      case TimerState.FINISHED:
        this.reset();
        break;
    }
  }

  /** Volta ao repouso, mantendo a última duração definida. */
  reset() {
    this.remainingMs = this.durationMs;
    this.endAt = null;
    this.state = TimerState.IDLE;
  }

  /**
   * Avança a máquina de estados com base no relógio.
   * @param {number} now instante atual em ms
   * @returns {boolean} true se o estado mudou (ex.: terminou), para a app guardar
   */
  update(now) {
    if (this.state === TimerState.RUNNING && now >= this.endAt) {
      this.remainingMs = 0;
      this.endAt = null;
      this.state = TimerState.FINISHED;
      return true;
    }
    return false;
  }

  /**
   * Tempo que falta, em ms.
   * @param {number} now instante atual em ms
   * @returns {number}
   */
  getRemainingMs(now) {
    if (this.state === TimerState.RUNNING) return Math.max(0, this.endAt - now);
    return this.remainingMs;
  }

  /** @returns {object} representação simples para guardar */
  toJSON() {
    return {
      durationMs: this.durationMs,
      remainingMs: this.remainingMs,
      endAt: this.endAt,
      state: this.state,
    };
  }

  /**
   * Reconstrói um temporizador a partir de dados guardados.
   * Dados inválidos dão origem a um temporizador novo (nunca rebenta a app).
   * @param {object} data
   * @param {number} now instante atual em ms (para atualizar um temporizador que estava a correr)
   * @returns {Timer}
   */
  static fromJSON(data, now) {
    const timer = new Timer();
    if (!data || typeof data !== 'object') return timer;

    timer.durationMs = Timer.clampMinutes(data.durationMs / Timer.MS_PER_MINUTE) * Timer.MS_PER_MINUTE;
    const remaining = Number(data.remainingMs);
    timer.remainingMs = Number.isFinite(remaining)
      ? Math.min(timer.durationMs, Math.max(0, remaining))
      : timer.durationMs;

    if (data.state === TimerState.RUNNING && Number.isFinite(data.endAt)) {
      timer.state = TimerState.RUNNING;
      timer.endAt = data.endAt;
      timer.update(now); // se terminou com a página fechada, passa já a FINISHED
    } else if (data.state === TimerState.PAUSED || data.state === TimerState.FINISHED) {
      timer.state = data.state;
    }
    return timer;
  }
}
