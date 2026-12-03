/**
 * Camada: Aplicação
 *
 * Contrato (interface) para guardar e carregar o estado da app.
 * O JavaScript não tem interfaces, por isso usamos uma classe base cujos
 * métodos têm de ser implementados pelas subclasses.
 *
 * A camada de aplicação depende apenas deste contrato e não sabe ONDE os dados
 * ficam (localStorage, ficheiro, memória...). É a infraestrutura que o implementa.
 */
class StateRepository {
  /**
   * @returns {object|null} dados guardados, ou null se não existirem
   */
  load() {
    throw new Error('StateRepository.load() tem de ser implementado pela subclasse');
  }

  /**
   * @param {object} data dados a guardar (resultado de AppState.toJSON())
   */
  save(data) {
    throw new Error('StateRepository.save() tem de ser implementado pela subclasse');
  }
}
