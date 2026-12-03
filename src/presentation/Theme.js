/**
 * Camada: Apresentação
 *
 * Identidade visual da app (decisões D28, D38 e D39).
 * Todas as cores e proporções estão aqui, para que a aparência mude num só sítio.
 */
const Theme = Object.freeze({
  colors: Object.freeze({
    background: '#F5F0E6', // creme
    ink: '#2B2B2B', // números e indicadores
    coral: '#E07A5F',
    amber: '#E9A23B',
    petrol: '#3D7A7A', // azul-petróleo
  }),

  /** Cor de cada prioridade: alta = coral, média = âmbar, baixa = azul-petróleo. */
  priorityColor: Object.freeze({
    [Priority.HIGH]: '#E07A5F',
    [Priority.MEDIUM]: '#E9A23B',
    [Priority.LOW]: '#3D7A7A',
  }),

  /**
   * Tamanho relativo de cada prioridade. A prioridade é codificada por tamanho
   * E por cor, para continuar legível por quem não distingue cores (RNF08).
   */
  prioritySize: Object.freeze({
    [Priority.HIGH]: 1,
    [Priority.MEDIUM]: 0.72,
    [Priority.LOW]: 0.48,
  }),

  /** Área mínima de toque em píxeis CSS (≈ 44 pt, recomendação da Apple; RNF07). */
  minTouchTarget: 44,

  fontFamily: 'sans-serif',
});
