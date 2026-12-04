const channels = [
  { name: 'WhatsApp', glyph: '◉', count: 2, color: '#56c596' },
  { name: 'Instagram', glyph: '◎', count: 1, color: '#d77ab8' },
  { name: 'Telegram', glyph: '➤', count: 1, color: '#72b5ea' },
  { name: 'Slack', glyph: '✣', count: 0, color: '#cf88bf' },
  { name: 'E-mail', glyph: '✉', count: 0, color: '#d7a85f' },
  { name: 'Discord', glyph: '◈', count: 0, color: '#8895ff' },
];
const threads = [
  { id: 1, name: 'Marina Costa', initials: 'MC', color: 1, online: true, channel: 'WhatsApp', topic: 'Parceria', time: 'agora', unread: true, assigned: true, preview: 'Perfeito! Posso te enviar o briefing ainda hoje.', sentiment: 'Positivo', messages: [
    { from: 'them', text: 'Oi, Allyson! Vi o conceito novo da campanha. Ficou incrível ✨', time: '10:42' },
    { from: 'me', text: 'Que bom que curtiu! Estou fechando os últimos detalhes agora.', time: '10:44' },
    { from: 'them', text: 'Perfeito! Posso te enviar o briefing ainda hoje.', time: '10:47' },
  ] },
  { id: 2, name: 'Studio Norte', initials: 'SN', color: 2, online: false, channel: 'Slack', topic: 'Projeto Aurora', time: '8 min', unread: true, assigned: true, preview: 'O protótipo está pronto para revisão 👀', sentiment: 'Neutro', messages: [
    { from: 'them', text: 'Bom dia, equipe! O protótipo da Aurora está pronto para revisão.', time: '10:35' },
    { from: 'me', text: 'Ótimo. Vou olhar a versão mobile também.', time: '10:37' },
    { from: 'them', text: 'O protótipo está pronto para revisão 👀', time: '10:41' },
  ] },
  { id: 3, name: 'Lucas Ferreira', initials: 'LF', color: 3, online: false, channel: 'Instagram', topic: 'Suporte', time: '16 min', unread: true, assigned: false, preview: 'Vocês atendem pedidos personalizados?', sentiment: 'Curioso', messages: [
    { from: 'them', text: 'Olá! Encontrei vocês pelo Instagram. Vocês atendem pedidos personalizados?', time: '10:28' },
    { from: 'me', text: 'Oi, Lucas! Sim, fazemos projetos sob medida. O que você tem em mente?', time: '10:31' },
    { from: 'them', text: 'Vocês atendem pedidos personalizados?', time: '10:34' },
  ] },
  { id: 4, name: 'Equipe de Produto', initials: 'EP', color: 4, online: false, channel: 'Telegram', topic: 'Interno', time: '32 min', unread: true, assigned: true, preview: 'A votação do próximo recurso fecha às 15h.', sentiment: 'Neutro', messages: [
    { from: 'them', text: 'Pessoal, deixei a votação do próximo recurso no canal.', time: '10:05' },
    { from: 'me', text: 'Já vi! Vou compartilhar com o time.', time: '10:10' },
    { from: 'them', text: 'A votação do próximo recurso fecha às 15h.', time: '10:18' },
  ] },
  { id: 5, name: 'Beatriz Almeida', initials: 'BA', color: 2, online: true, channel: 'E-mail', topic: 'Cliente VIP', time: '1 h', unread: false, assigned: true, preview: 'Obrigada pelo retorno rápido, ficou ótimo.', sentiment: 'Positivo', messages: [
    { from: 'them', text: 'Segue a aprovação do material. Obrigada pelo retorno rápido, ficou ótimo.', time: '09:42' },
    { from: 'me', text: 'Agradeço, Beatriz! Vou enviar os arquivos finais até o fim do dia.', time: '09:51' },
  ] },
  { id: 6, name: 'Dev Community', initials: 'DC', color: 1, online: false, channel: 'Discord', topic: 'Comunidade', time: '2 h', unread: false, assigned: false, preview: 'Alguém já testou a nova integração?', sentiment: 'Neutro', messages: [
    { from: 'them', text: 'Alguém já testou a nova integração do Constellation?', time: '08:45' },
    { from: 'me', text: 'Estamos preparando uma demonstração. Compartilho novidades em breve!', time: '08:50' },
  ] },
];

let activeId = 1;
let activeFilter = 'all';
let activeChannel = '';
let activeView = 'inbox';
let searchQuery = '';
let translated = false;
let summaryVisible = false;
let workflows = JSON.parse(localStorage.getItem('ara1001-workflows') || 'null') || [
  { name: 'Boas-vindas instantâneas', detail: 'WhatsApp + Instagram · ativo', state: 'Ativo' },
  { name: 'Resumo de fim de dia', detail: 'Slack + E-mail · dias úteis, 17h', state: 'Ativo' },
  { name: 'Alerta de cliente VIP', detail: 'Todos os canais · prioridade alta', state: 'Ativo' },
];

const $ = (selector, root = document) => root.querySelector(selector);
const esc = (value) => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const current = () => threads.find(thread => thread.id === activeId) || threads[0];
const channel = name => channels.find(item => item.name === name) || channels[0];

function renderChannels() {
  $('#channel-list').innerHTML = channels.map(item => `<button class="channel-item" data-channel="${esc(item.name)}" title="Filtrar por ${esc(item.name)}"><span class="channel-logo" style="color:${item.color}">${item.glyph}</span><span>${esc(item.name)}</span>${item.count ? `<span class="channel-unread">${item.count}</span>` : '<i class="channel-health"></i>'}</button>`).join('');
}

function visibleThreads() {
  return threads.filter(thread => {
    const matchesFilter = activeFilter === 'all' || (activeFilter === 'unread' ? thread.unread : thread.assigned);
    const matchesChannel = !activeChannel || thread.channel === activeChannel;
    const matchesSearch = !searchQuery || `${thread.name} ${thread.channel} ${thread.preview} ${thread.topic}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesView = activeView !== 'priorities' || thread.unread || thread.topic === 'Cliente VIP';
    return matchesFilter && matchesChannel && matchesSearch && matchesView;
  });
}

function renderRows() {
  const rows = visibleThreads();
  if (!rows.some(item => item.id === activeId) && rows.length) activeId = rows[0].id;
  $('#conversation-list').innerHTML = rows.length ? rows.map(thread => {
    const item = channel(thread.channel);
    return `<button class="conversation-row ${thread.id === activeId ? 'selected' : ''}" data-thread="${thread.id}" role="listitem"><span class="contact-avatar color-${thread.color}">${esc(thread.initials)}${thread.online ? '<i class="online-dot"></i>' : ''}</span><span class="row-main"><span class="row-head"><strong>${esc(thread.name)}</strong><span class="row-time">${esc(thread.time)}</span></span><span class="row-preview"><span class="chip-glyph" style="color:${item.color}">${item.glyph}</span>${esc(thread.preview)}</span><span class="row-tags"><span class="topic-chip">${esc(thread.topic)}</span>${thread.unread ? '<i class="unread-indicator"></i>' : ''}</span></span></button>`;
  }).join('') : '<div class="empty-state">Nenhuma conversa encontrada.<br><small>Tente outro canal ou termo de busca.</small></div>';
  if (rows.length) renderConversation();
  else $('#conversation').innerHTML = '';
}

function renderConversation() {
  const thread = current();
  if (!thread) return;
  const item = channel(thread.channel);
  const lines = thread.messages.map(message => {
    const outgoing = message.from === 'me';
    const text = translated && !outgoing ? translateDemo(message.text) : message.text;
    return `<div class="message-line ${outgoing ? 'outgoing' : ''}">${outgoing ? '' : `<span class="message-avatar">${esc(thread.initials)}</span>`}<div class="bubble-wrap"><div class="bubble">${esc(text)}</div>${translated && !outgoing ? '<div class="translation-note">✦ Tradução de demonstração · English</div>' : ''}<div class="message-time">${esc(message.time)}${outgoing ? ' · ✓✓' : ''}</div></div></div>`;
  }).join('');
  $('#conversation').innerHTML = `<div class="conversation-head"><div class="person-meta"><span class="contact-avatar color-${thread.color}">${esc(thread.initials)}${thread.online ? '<i class="online-dot"></i>' : ''}</span><div><div class="person-name">${esc(thread.name)}</div><div class="person-sub"><span class="channel-chip"><span class="chip-glyph" style="color:${item.color}">${item.glyph}</span>${esc(thread.channel)}</span> <span>·</span> <span class="green-word">${thread.online ? 'online' : 'ativo recentemente'}</span></div></div></div><div class="person-actions"><button class="icon-button" title="Gerar resumo" aria-label="Gerar resumo" data-action="summary">✦</button><button class="icon-button" title="Atribuir conversa" aria-label="Atribuir conversa" data-action="assign">♙</button><button class="icon-button" title="Mais opções" aria-label="Mais opções" data-action="more">•••</button></div></div><div class="message-stream"><div class="day-divider">Hoje, 4 de dezembro</div>${summaryVisible ? `<div class="ai-summary"><strong>✦ Resumo da conversa</strong><br>${esc(thread.name)} demonstrou interesse em ${esc(thread.topic.toLowerCase())}. Próximo passo: responder com prazo e alinhar os detalhes pelo ${esc(thread.channel)}.</div>` : ''}${lines}</div><div class="composer"><div class="reply-context">Respondendo em <span class="chip-glyph" style="color:${item.color}">${item.glyph}</span><b>${esc(thread.channel)}</b><span>· ARA adapta a mensagem ao canal</span></div><div class="composer-box"><textarea id="reply-input" placeholder="Escreva sua resposta… (Enter para enviar)"></textarea><div class="composer-controls"><div class="tool-group"><button class="tool-button" data-action="attach">＋ Anexar</button><button class="tool-button" data-action="translate">文 Traduzir</button><button class="tool-button" data-action="tone">✦ Tom</button></div><button class="send-button" data-action="send">Enviar <span>↗</span></button></div></div></div>`;
  const stream = $('.message-stream');
  if (stream) stream.scrollTop = stream.scrollHeight;
}

function translateDemo(text) {
  const translations = {
    'Oi, Allyson! Vi o conceito novo da campanha. Ficou incrível ✨': 'Hi, Allyson! I saw the campaign concept. It looks amazing ✨',
    'Perfeito! Posso te enviar o briefing ainda hoje.': 'Perfect! I can send you the brief later today.',
    'Bom dia, equipe! O protótipo da Aurora está pronto para revisão.': 'Good morning, team! The Aurora prototype is ready for review.',
    'Olá! Encontrei vocês pelo Instagram. Vocês atendem pedidos personalizados?': 'Hello! I found you on Instagram. Do you take custom requests?',
  };
  return translations[text] || text;
}

function toast(message) {
  const node = document.createElement('div'); node.className = 'toast'; node.textContent = message; $('#toast-region').append(node);
  setTimeout(() => node.remove(), 3300);
}

function setView(view) {
  activeView = view; activeChannel = '';
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === view));
  const inbox = $('#inbox-view'); const alt = $('#alternate-view');
  if (view === 'inbox' || view === 'priorities') {
    inbox.classList.remove('hidden'); alt.classList.add('hidden');
    $('#page-title').textContent = view === 'priorities' ? 'Prioridades' : 'Caixa unificada';
    renderRows(); return;
  }
  inbox.classList.add('hidden'); alt.classList.remove('hidden');
  $('#page-title').textContent = view === 'automations' ? 'Automações' : 'Insights';
  if (view === 'automations') renderAutomations(); else renderInsights();
}

function renderAutomations() {
  $('#alternate-view').innerHTML = `<div class="eyebrow"><span class="sparkle">✦</span> FLUXOS QUE CONECTAM</div><div class="page-intro"><div><h1>Automações inteligentes</h1><p>Crie regras que conectam canais e liberam seu tempo.</p></div><button class="button button-primary" id="create-workflow">＋ Novo fluxo</button></div><div class="alt-cards">${workflows.map((flow, index) => `<article class="alt-card"><span class="metric-symbol lavender">⌘</span><h3>${esc(flow.name)}</h3><p>${esc(flow.detail)}</p><span class="topic-chip">${esc(flow.state)}</span><div class="alt-action" data-delete-flow="${index}">Ver detalhes&nbsp; →</div></article>`).join('')}<article class="alt-card"><span class="metric-symbol amber">＋</span><h3>Comece com um modelo</h3><p>Use gatilhos e ações prontos para suporte, vendas e comunidade.</p><div class="alt-action" id="template-workflow">Explorar modelos&nbsp; →</div></article></div>`;
}

function renderInsights() {
  $('#alternate-view').innerHTML = `<div class="eyebrow"><span class="sparkle">✦</span> SINAIS EM TEMPO REAL</div><h1>Insights de comunicação</h1><p>Entenda o que está acontecendo nas conversas, sem perder o contexto.</p><div class="alt-cards"><article class="alt-card"><span class="metric-symbol mint">ϟ</span><h3>Resposta mais ágil</h3><p>Seu tempo médio caiu 18% neste mês. Telegram e WhatsApp concentram as respostas mais rápidas.</p><strong>12 min</strong></article><article class="alt-card"><span class="metric-symbol pink">♡</span><h3>Sentimento positivo</h3><p>As conversas recentes mantêm um tom favorável, com destaque para parcerias e suporte.</p><strong>84%</strong></article><article class="alt-card"><span class="metric-symbol amber">◷</span><h3>Horário de pico</h3><p>As interações aumentam entre 10h e 12h. O fluxo de boas-vindas está respondendo sem espera.</p><strong>10h–12h</strong></article></div>`;
}

function openWorkflowDialog() { $('#workflow-dialog').showModal(); }

document.addEventListener('click', event => {
  const nav = event.target.closest('[data-view]');
  if (nav) { setView(nav.dataset.view); return; }
  const row = event.target.closest('[data-thread]');
  if (row) { activeId = Number(row.dataset.thread); current().unread = false; summaryVisible = false; translated = false; renderRows(); updateUnread(); return; }
  const ch = event.target.closest('[data-channel]');
  if (ch) { activeChannel = activeChannel === ch.dataset.channel ? '' : ch.dataset.channel; activeView = 'inbox'; document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === 'inbox')); $('#page-title').textContent = activeChannel || 'Caixa unificada'; renderRows(); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'send') sendReply();
  if (action === 'summary') { summaryVisible = !summaryVisible; renderConversation(); }
  if (action === 'translate') { translated = !translated; renderConversation(); toast(translated ? 'Prévia de tradução ativada.' : 'Prévia original restaurada.'); }
  if (action === 'assign') { current().assigned = !current().assigned; toast(current().assigned ? `Conversa atribuída a Allyson.` : 'Atribuição removida.'); renderRows(); }
  if (action === 'more') toast('Conversa marcada como importante.');
  if (action === 'attach') toast('Anexos de demonstração: integração pronta para configurar.');
  if (action === 'tone') toast('Sugestão de tom: claro, próximo e profissional.');
  if (event.target.closest('#create-workflow')) openWorkflowDialog();
  if (event.target.closest('#template-workflow')) { workflows.push({ name: 'Acompanhamento após 24h', detail: 'WhatsApp + E-mail · modelo', state: 'Rascunho' }); persistWorkflows(); renderAutomations(); toast('Modelo adicionado aos seus fluxos.'); }
  const remove = event.target.closest('[data-delete-flow]');
  if (remove) toast(`Fluxo “${workflows[Number(remove.dataset.deleteFlow)].name}” está pronto para edição.`);
  if (event.target.closest('#new-message')) $('#composer-dialog').showModal();
  if (event.target.closest('#add-channel')) toast('Conectores disponíveis: WhatsApp, Telegram, Instagram, Slack, E-mail e Discord. Configure as credenciais para ativá-los.');
  if (event.target.closest('#notifications')) toast('Você está em dia. 4 conversas aguardam sua resposta.');
  if (event.target.closest('#help-button')) toast('Dica: ✦ resume a conversa; 文 mostra uma prévia de tradução.');
  if (event.target.closest('#filter-button')) { activeFilter = activeFilter === 'assigned' ? 'all' : 'assigned'; document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.dataset.filter === activeFilter)); renderRows(); }
});

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  activeFilter = tab.dataset.filter;
  document.querySelectorAll('.tab').forEach(item => item.classList.toggle('active', item === tab));
  renderRows();
}));
$('#search').addEventListener('input', event => { searchQuery = event.target.value; renderRows(); });
$('#conversation').addEventListener('keydown', event => {
  if (event.target.id === 'reply-input' && event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendReply(); }
});
$('#composer-form').addEventListener('submit', event => {
  event.preventDefault(); const data = new FormData(event.currentTarget); const recipient = String(data.get('recipient')).trim();
  const selected = [...event.currentTarget.elements.channels.selectedOptions].map(option => option.value);
  toast(`Rascunho criado para ${recipient}${selected.length ? ` · ${selected.join(' + ')}` : ''}. Revise antes de enviar.`);
  event.currentTarget.reset(); $('#composer-dialog').close();
});
$('#workflow-form').addEventListener('submit', event => {
  event.preventDefault(); const data = new FormData(event.currentTarget); const selected = [...event.currentTarget.elements.channels.selectedOptions].map(option => option.value);
  workflows.unshift({ name: String(data.get('name')).trim(), detail: `${selected.join(' + ') || 'Todos os canais'} · ${String(data.get('trigger')).toLowerCase()}`, state: 'Ativo' });
  persistWorkflows(); event.currentTarget.reset(); $('#workflow-dialog').close(); renderAutomations(); toast('Automação criada e salva neste navegador.');
});
function persistWorkflows() { localStorage.setItem('ara1001-workflows', JSON.stringify(workflows)); }
function updateUnread() { $('#unread-count').textContent = threads.filter(thread => thread.unread).length; }
function sendReply() {
  const input = $('#reply-input'); if (!input || !input.value.trim()) { toast('Escreva uma mensagem antes de enviar.'); return; }
  current().messages.push({ from: 'me', text: input.value.trim(), time: new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date()) });
  current().preview = input.value.trim(); current().time = 'agora'; input.value = ''; renderRows(); toast(`Resposta registrada na simulação de ${current().channel}.`);
}
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#search').focus(); }
  if (event.key === 'Escape') { $('#composer-dialog').close(); $('#workflow-dialog').close(); }
});

renderChannels(); renderRows(); updateUnread();
