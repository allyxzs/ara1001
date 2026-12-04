<div align="center">

<img src="public/assets/ara1001.webp" alt="Logo ARA 1001" width="360">

# ARA 1001 · Constellation

### Um centro de comando para conversas que atravessam plataformas.

Caixa unificada · contexto compartilhado · fluxos multicanal

<img src="public/assets/constellation-tour.gif" alt="Demonstração da caixa unificada, resumo de conversa e automações" width="900">

<br>

![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-65a875?style=flat-square&logo=node.js&logoColor=white)
![Dependências externas](https://img.shields.io/badge/depend%C3%AAncias-nenhuma-7e72bc?style=flat-square)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-f36c76?style=flat-square)
![Criado por allyxzs](https://img.shields.io/badge/criado%20por-allyxzs-343747?style=flat-square)

</div>

---

## Visão geral

A **ARA 1001 Constellation** é um hub de comunicação multiplataforma pensado para acompanhar conversas, equipes e clientes sem perder o contexto entre canais. A interface reúne uma caixa de entrada demonstrativa, prioridades, resumos, tradução de prévia e automações em uma experiência única.

> **Estado desta versão:** o produto é um protótipo funcional local. As conversas são dados de demonstração; nenhuma conta externa está conectada e nenhuma mensagem é entregue a WhatsApp, Instagram ou outros serviços. A camada de conectores define a base para integrações oficiais, que ainda precisam ser implementadas e autorizadas.

## Prévia da experiência

<div align="center">

![Prévia ilustrativa da caixa unificada](public/assets/constellation-preview.png)

*Caixa unificada com conversas demonstrativas de seis canais.*

![Prévia ilustrativa das automações](public/assets/automation-preview.png)

*Fluxos multicanal com gatilhos, canais e estados.*

</div>

## O que já funciona

- **Caixa unificada demonstrativa:** visualize conversas de WhatsApp, Instagram, Telegram, Slack, e-mail e Discord em uma lista com busca, filtros, tópicos e status.
- **Contexto da conversa:** consulte mensagens em sequência, canal de origem e pessoa responsável.
- **Composer multicanal:** prepare rascunhos com mais de um canal selecionado e revise antes de enviar.
- **Resumo contextual:** veja um resumo demonstrativo com assunto e próximo passo sugerido.
- **Prévia de tradução:** alterne entre a mensagem de exemplo original e uma tradução demonstrativa.
- **Fluxos de trabalho:** crie automações com gatilhos e canais; os fluxos ficam salvos no armazenamento local do navegador.
- **Prioridades e insights:** destaque mensagens pendentes e veja indicadores ilustrativos de resposta e sentimento.
- **Experiência responsiva:** interface adaptada para desktop e telas menores.
- **Servidor Node.js sem dependências:** entrega os arquivos estáticos e oferece o endpoint de saúde `/api/health`.

## Experimente localmente

**Requisito:** Node.js 18 ou superior. Não é necessário instalar pacotes.

```bash
npm run dev
```

Abra `http://localhost:3000` no navegador. As respostas enviadas na interface alteram somente a conversa de demonstração atual. Os fluxos criados são salvos em `localStorage`.

## Base de integração

Os adaptadores isolam a lógica de cada provedor. `ProviderAdapter` define o contrato comum; `MemoryProvider` oferece um adaptador local; `ConnectorRegistry` reúne os canais; e `ConversationHub` agrega caixas e devolve o resultado de cada envio separadamente, inclusive em caso de falha parcial.

Para integrações externas, o próximo passo é implementar adaptadores no servidor e adicionar os fluxos oficiais de autenticação e recebimento de eventos. Tokens e segredos devem permanecer no servidor. Consulte [docs/CONNECTORS.md](docs/CONNECTORS.md) para o contrato e os requisitos de integração.

## Estrutura do projeto

```text
ARA-1001-Constellation/
├── docs/
│   └── CONNECTORS.md
├── public/
│   ├── app.js
│   ├── index.html
│   ├── styles.css
│   └── assets/
│       ├── ara1001.webp
│       ├── automation-preview.png
│       ├── constellation-preview.png
│       └── constellation-tour.gif
├── src/
│   ├── connectors/
│   │   ├── provider-contract.js
│   │   └── registry.js
│   └── core/
│       └── conversation-hub.js
├── package.json
└── server.js
```

## Criado por

**allyxzs** · [GitHub](https://github.com/allyxzs)

ARA 1001 Constellation é distribuída sob a licença [MIT](LICENSE).
