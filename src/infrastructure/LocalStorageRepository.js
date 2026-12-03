/**
 * Camada: Infraestrutura
 *
 * Implementação do contrato StateRepository com o localStorage do browser.
 * Os dados ficam apenas no próprio dispositivo: não há base de dados nem
 * serviços externos (requisito RNF06 e decisão D21).
 */
class LocalStorageRepository extends StateRepository {
  /**
   * @param {string} key chave usada no localStorage
   * @param {Storage} [storage] permite injetar outro armazenamento (ex.: nos testes)
   */
  constructor(key, storage = LocalStorageRepository.defaultStorage()) {
    super();
    this.key = key;
    this.storage = storage;
  }

  /**
   * Obtém o localStorage, se existir e estiver acessível.
   * Alguns browsers em modo privado lançam erro só por se aceder a ele.
   * @returns {Storage|null}
   */
  static defaultStorage() {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch (error) {
      return null;
    }
  }

  /** @returns {object|null} */
  load() {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(this.key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null; // dados corrompidos: a app recomeça com o estado inicial
    }
  }

  /** @param {object} data */
  save(data) {
    if (!this.storage) return;
    try {
      this.storage.setItem(this.key, JSON.stringify(data));
    } catch (error) {
      // Armazenamento cheio ou bloqueado: a app continua a funcionar, só não guarda.
    }
  }
}
