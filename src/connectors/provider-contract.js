/**
 * Common contract for channel adapters.
 * Implementations must own authentication and provider-specific payload mapping.
 * Never put access tokens in browser code or commit them to the repository.
 */
export class ProviderAdapter {
  constructor({ id, label, capabilities = [] }) {
    if (!id || !label) throw new TypeError('ProviderAdapter needs an id and label.');
    this.id = id;
    this.label = label;
    this.capabilities = new Set(capabilities);
  }

  async getStatus() { throw new Error(`${this.label} must implement getStatus().`); }
  async listConversations() { throw new Error(`${this.label} must implement listConversations().`); }
  async sendMessage() { throw new Error(`${this.label} must implement sendMessage().`); }

  normalizeMessage(message) {
    if (!message?.id || !message?.conversationId || !message?.text) {
      throw new TypeError('A normalized message needs id, conversationId and text.');
    }
    return {
      id: String(message.id),
      conversationId: String(message.conversationId),
      channel: this.id,
      text: String(message.text),
      direction: message.direction === 'outgoing' ? 'outgoing' : 'incoming',
      timestamp: message.timestamp ? new Date(message.timestamp).toISOString() : new Date().toISOString(),
      author: message.author ? String(message.author) : 'unknown',
      metadata: message.metadata && typeof message.metadata === 'object' ? message.metadata : {},
    };
  }
}

/** Small in-memory adapter for previews and local integration development. */
export class MemoryProvider extends ProviderAdapter {
  constructor({ id = 'memory', label = 'Memory Demo', messages = [] } = {}) {
    super({ id, label, capabilities: ['inbox', 'send'] });
    this.messages = messages.map(message => this.normalizeMessage(message));
  }

  async getStatus() { return { id: this.id, connected: true, mode: 'memory' }; }

  async listConversations() {
    const grouped = new Map();
    for (const message of this.messages) {
      const list = grouped.get(message.conversationId) || [];
      list.push(message);
      grouped.set(message.conversationId, list);
    }
    return [...grouped.entries()].map(([id, messages]) => ({ id, messages }));
  }

  async sendMessage({ conversationId, text, author = 'ARA 1001' }) {
    const message = this.normalizeMessage({
      id: `mem-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      conversationId,
      text,
      author,
      direction: 'outgoing',
      timestamp: new Date().toISOString(),
    });
    this.messages.push(message);
    return message;
  }
}
