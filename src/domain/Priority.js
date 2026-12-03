/**
 * Camada: Domínio
 *
 * Prioridade de uma tarefa do organizador.
 * O domínio só conhece o significado (alta, média, baixa); a forma como cada
 * prioridade é desenhada (cor e tamanho) pertence à camada de apresentação (Theme).
 */
const Priority = Object.freeze({
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
});

/** Ordem de apresentação dos botões: da mais para a menos importante. */
const PRIORITY_ORDER = Object.freeze([Priority.HIGH, Priority.MEDIUM, Priority.LOW]);

/**
 * Verifica se um valor é uma prioridade válida (útil ao restaurar dados guardados).
 * @param {*} value
 * @returns {boolean}
 */
function isValidPriority(value) {
  return PRIORITY_ORDER.includes(value);
}
