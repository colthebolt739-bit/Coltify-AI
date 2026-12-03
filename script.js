(() => {
  const $ = (selector) => document.querySelector(selector);
  const historyEl = $('#chatHistory');
  const messagesEl = $('#messages');
  const welcomeEl = $('#welcome');
  const input = $('#messageInput');
  const form = $('#chatForm');
  const note = $('#connectionNote');
  const storageKey = 'coltify.workspace.v1';
  let chats = loadChats();
  let activeId = chats[0]?.id || null;
  let busy = false;

  function loadChats() {
    try { const data = JSON.parse(localStorage.getItem(storageKey) || '[]'); return Array.isArray(data) ? data : []; }
    catch { return []; }
  }
  function persist() { localStorage.setItem(storageKey, JSON.stringify(chats)); }
  function activeChat() { return chats.find(chat => chat.id === activeId); }
  function newChat() {
    const chat = { id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), title: 'New chat', messages: [], updated: Date.now() };
    chats.unshift(chat); activeId = chat.id; persist(); render(); input.focus(); closeSidebar();
  }
  function renderHistory() {
    historyEl.replaceChildren();
    chats.sort((a,b) => b.updated - a.updated).forEach(chat => {
      const row = document.createElement('div'); row.className = `history-row${chat.id === activeId ? ' active' : ''}`;
      const open = document.createElement('button'); open.className = 'history-item'; open.textContent = chat.title; open.title = chat.title;
      open.addEventListener('click', () => { activeId = chat.id; render(); closeSidebar(); });
      const remove = document.createElement('button'); remove.className = 'history-delete'; remove.textContent = '×'; remove.title = 'Delete conversation';
      remove.addEventListener('click', () => { chats = chats.filter(item => item.id !== chat.id); if (activeId === chat.id) activeId = chats[0]?.id || null; persist(); render(); });
      row.append(open, remove); historyEl.append(row);
    });
    if (!chats.length) { const empty = document.createElement('p'); empty.className = 'history-empty'; empty.textContent = 'Your conversations will appear here.'; historyEl.append(empty); }
  }
  function addMessage(role, content) {
    const chat = activeChat(); if (!chat) return;
    chat.messages.push({ role, content, time: Date.now() }); chat.updated = Date.now();
    if (role === 'user' && chat.title === 'New chat') chat.title = content.trim().slice(0, 34) || 'New chat';
    persist(); renderMessages(); renderHistory();
  }
  function renderMessages() {
    const chat = activeChat(); const items = chat?.messages || [];
    welcomeEl.hidden = items.length > 0;
    messagesEl.replaceChildren();
    items.forEach(message => {
      const row = document.createElement('article'); row.className = `message-row ${message.role}`;
      const avatar = document.createElement('div'); avatar.className = 'message-avatar'; avatar.textContent = message.role === 'user' ? 'Y' : 'C';
      const body = document.createElement('div'); body.className = 'message-body';
      const label = document.createElement('div'); label.className = 'message-label'; label.textContent = message.role === 'user' ? 'YOU' : 'COLTIFY AI';
      const text = document.createElement('p'); text.textContent = message.content;
      body.append(label, text); row.append(avatar, body); messagesEl.append(row);
    });
    $('#conversation').scrollTop = $('#conversation').scrollHeight;
  }
  function render() { renderHistory(); renderMessages(); }
  function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2600); }
  function closeSidebar() { $('#sidebar').classList.remove('sidebar-open'); }
  function setBusy(value) { busy = value; $('#sendButton').disabled = value; input.disabled = value; }
  async function sendMessage(text) {
    const message = text.trim(); if (!message || busy) return;
    if (!activeChat()) { const chat = { id: String(Date.now()), title: 'New chat', messages: [], updated: Date.now() }; chats.unshift(chat); activeId = chat.id; }
    input.value = ''; input.style.height = 'auto'; addMessage('user', message);
    const endpoint = localStorage.getItem('coltify.endpoint') || '';
    if (!endpoint) {
      note.classList.add('note-attention');
      addMessage('assistant', 'Your message is saved in this browser, but live AI is not connected yet. Open Settings to connect a secure AI backend. This website does not pretend to generate AI answers when no AI service is connected.');
      return;
    }
    setBusy(true);
    const chat = activeChat();
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: chat.messages.map(({role,content}) => ({role,content})) }) });
      if (!response.ok) throw new Error(`Server returned ${response.status}`);
      const data = await response.json();
      if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('The server response did not include a reply.');
      addMessage('assistant', data.reply.trim());
    } catch (error) {
      addMessage('assistant', `I couldn't reach the AI service. ${error.message} Check the endpoint in Settings and try again.`);
    } finally { setBusy(false); input.focus(); }
  }

  $('#newChat').addEventListener('click', newChat);
  $('#clearChat').addEventListener('click', newChat);
  form.addEventListener('submit', event => { event.preventDefault(); sendMessage(input.value); });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 180)}px`; });
  input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); } });
  document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => { input.value = button.dataset.prompt; input.focus(); input.setSelectionRange(input.value.length, input.value.length); }));
  $('#settingsButton').addEventListener('click', () => { $('#apiEndpoint').value = localStorage.getItem('coltify.endpoint') || ''; $('#settingsModal').hidden = false; closeSidebar(); });
  $('#closeSettings').addEventListener('click', () => { $('#settingsModal').hidden = true; });
  $('#saveSettings').addEventListener('click', () => {
    const value = $('#apiEndpoint').value.trim();
    if (value && !/^https?:\/\//i.test(value)) { showToast('Please enter a complete http or https URL.'); return; }
    localStorage.setItem('coltify.endpoint', value); $('#settingsModal').hidden = true;
    note.textContent = value ? 'AI endpoint saved. Send a message to test the connection.' : 'Chat interface ready. Connect an AI service in Settings to get live AI responses.';
    showToast('Settings saved on this device.');
  });
  $('#settingsModal').addEventListener('click', event => { if (event.target === $('#settingsModal')) $('#settingsModal').hidden = true; });
  $('#openSidebar').addEventListener('click', () => $('#sidebar').classList.add('sidebar-open'));
  $('#closeSidebar').addEventListener('click', closeSidebar);
  render();
})();
