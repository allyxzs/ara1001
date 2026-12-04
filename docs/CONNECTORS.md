# Conectores de canal

ARA 1001 usa adaptadores para manter a caixa de entrada independente das APIs de cada plataforma. O contrato comum fica em `src/connectors/provider-contract.js`; `ConnectorRegistry` registra adaptadores e `ConversationHub` agrega resultados e distribui uma mensagem para vários destinos.

## Contrato

Todo adaptador deve fornecer:

- `getStatus()` para informar conexão e modo;
- `listConversations()` para devolver conversas normalizadas;
- `sendMessage({ conversationId, text, author })` para enviar pelo provedor.

`normalizeMessage()` padroniza identificador, canal, direção, data, autor e metadados. O `MemoryProvider` é uma implementação local em memória para desenvolver e demonstrar o fluxo sem chamar uma rede externa.

## Resiliência e entrega

O hub agrega canais com `Promise.allSettled`: uma falha em um provedor não descarta o resultado dos demais. O envio múltiplo devolve um resultado individual por destino (`sent` ou `failed`), para que a interface possa exibir entregas parciais. Repetições, limites de API e idempotência devem ser implementados no adaptador de cada provedor antes de ativar envios reais.

## Integrações reais

A prévia do produto inclui dados simulados de WhatsApp, Instagram, Telegram, Slack, e-mail e Discord. Ela não se autentica nem envia mensagens reais. Para conectar um canal, implemente seu adaptador no servidor, conclua o fluxo oficial de autorização do provedor, armazene tokens em um cofre de segredos do servidor e valide webhooks assinados. Não exponha tokens no navegador ou no histórico do Git. Os provedores possuem permissões, limites e condições de uso próprios; a disponibilidade de cada recurso depende da conta e da API aprovada.
