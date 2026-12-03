/**
 * Camada: Domínio
 *
 * Contador simples que nunca desce abaixo de zero.
 */
class Counter {
  /**
   * @param {number} [value] valor inicial
   */
  constructor(value = 0) {
    this.value = Counter.sanitize(value);
  }

  /**
   * Garante um inteiro não negativo.
   * @param {*} value
   * @returns {number}
   */
  static sanitize(value) {
    const number = Math.floor(Number(value));
    return Number.isFinite(number) && number > 0 ? number : 0;
  }

  /** @returns {number} */
  getValue() {
    return this.value;
  }

  /** Soma 1. */
  increment() {
    this.value += 1;
  }

  /**
   * Subtrai 1, sem descer abaixo de zero.
   * @returns {boolean} true se o valor mudou
   */
  decrement() {
    if (this.value === 0) return false;
    this.value -= 1;
    return true;
  }

  /** Repõe a zero. */
  reset() {
    this.value = 0;
  }

  /** @returns {object} */
  toJSON() {
    return { value: this.value };
  }

  /**
   * @param {object} data
   * @returns {Counter}
   */
  static fromJSON(data) {
    return new Counter(data && data.value);
  }
}
