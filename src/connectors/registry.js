/** Holds provider adapters and exposes a stable channel-independent interface. */
export class ConnectorRegistry {
  #providers = new Map();

  register(provider) {
    if (!provider?.id || typeof provider.sendMessage !== 'function') {
      throw new TypeError('A connector needs an id and sendMessage().');
    }
    if (this.#providers.has(provider.id)) throw new Error(`Connector "${provider.id}" is already registered.`);
    this.#providers.set(provider.id, provider);
    return this;
  }

  get(id) {
    const provider = this.#providers.get(id);
    if (!provider) throw new Error(`Connector "${id}" is not registered.`);
    return provider;
  }

  list() { return [...this.#providers.values()]; }
}
