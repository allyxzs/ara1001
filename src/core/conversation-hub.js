/** Orchestrates multiple connectors without coupling the inbox to vendor APIs. */
export class ConversationHub {
  constructor(registry) {
    if (!registry || typeof registry.list !== 'function' || typeof registry.get !== 'function') {
      throw new TypeError('ConversationHub needs a ConnectorRegistry.');
    }
    this.registry = registry;
  }

  async getChannelStatuses() {
    const providers = this.registry.list();
    const results = await Promise.allSettled(providers.map(provider => provider.getStatus()));
    return results.map((result, index) => result.status === 'fulfilled'
      ? { ...result.value, providerId: providers[index].id, error: null }
      : { providerId: providers[index].id, connected: false, error: result.reason?.message || 'Status unavailable' });
  }

  /** Keeps healthy channels available if another provider API is down. */
  async getInbox() {
    const providers = this.registry.list();
    const results = await Promise.allSettled(providers.map(provider => provider.listConversations()));
    return results.flatMap((result, index) => {
      if (result.status !== 'fulfilled') return [{ providerId: providers[index].id, error: result.reason?.message || 'Inbox unavailable' }];
      return result.value.map(conversation => ({ ...conversation, providerId: providers[index].id, error: null }));
    });
  }

  /** Sends channel-specific copies and reports each outcome independently. */
  async sendAcrossChannels({ targets, text, author }) {
    if (!Array.isArray(targets) || targets.length === 0) throw new TypeError('Choose at least one channel target.');
    if (!String(text || '').trim()) throw new TypeError('Message text cannot be empty.');
    const settled = await Promise.allSettled(targets.map(async target => {
      const provider = this.registry.get(target.providerId);
      const message = await provider.sendMessage({ conversationId: target.conversationId, text: String(text).trim(), author });
      return { providerId: provider.id, status: 'sent', message };
    }));
    return settled.map((result, index) => result.status === 'fulfilled'
      ? result.value
      : { providerId: targets[index].providerId, status: 'failed', error: result.reason?.message || 'Delivery failed' });
  }
}
