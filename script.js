const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    menuButton.textContent = isOpen ? '×' : '☰';
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      menuButton.textContent = '☰';
    });
  });
}


// Chat controls and local conversation history. Live AI requires a secure backend.
(() => {
  const $ = (s) => document.querySelector(s);
  const overlay = $('#chatOverlay');
  const history = $('#chatHistory');
  const messages = $('#chatMessages');
  const input = $('#chatInput');
  const form = $('#chatForm');
  const key = 'coltify.original-site.chats.v1';
  let chats = []; let activeId = null;
  try { const parsed = JSON.parse(localStorage.getItem(key) || '[]'); if (Array.isArray(parsed)) chats = parsed; } catch {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(chats)); } catch {} };
  const active = () => chats.find(c => c.id === activeId);
  function openChat() { overlay.classList.add('open'); overlay.setAttribute('aria-hidden','false'); if (!active()) createChat(); else render(); input.focus(); document.body.style.overflow='hidden'; }
  function closeChat() { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
  function createChat() { const chat={id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+Math.random())), title:'New chat', messages:[], updated:Date.now()}; chats.unshift(chat); activeId=chat.id; save(); render(); input.value=''; input.focus(); }
  function render() {
    history.replaceChildren();
    [...chats].sort((a,b)=>b.updated-a.updated).forEach(chat=>{
      const row=document.createElement('div'); row.className='chat-history-row'+(chat.id===activeId?' active':'');
      const open=document.createElement('button'); open.type='button'; open.className='chat-history-open'; open.textContent=chat.title; open.title=chat.title; open.addEventListener('click',()=>{activeId=chat.id;render();});
      const del=document.createElement('button'); del.type='button'; del.className='chat-history-delete'; del.textContent='×'; del.title='Delete chat'; del.setAttribute('aria-label','Delete '+chat.title); del.addEventListener('click',()=>{chats=chats.filter(c=>c.id!==chat.id);if(activeId===chat.id)activeId=chats[0]?.id||null;if(!activeId)createChat();else{save();render();}});
      row.append(open,del); history.append(row);
    });
    if(!chats.length){const empty=document.createElement('p');empty.className='chat-history-empty';empty.textContent='Your chats will appear here.';history.append(empty);}
    const chat=active(); $('#chatTitle').textContent=chat?.title||'New chat';
    messages.querySelectorAll('.chat-message').forEach(n=>n.remove());
    const welcome=$('#chatWelcome'); welcome.hidden=!!chat?.messages.length;
    (chat?.messages||[]).forEach(m=>{const row=document.createElement('article');row.className='chat-message '+m.role;const avatar=document.createElement('div');avatar.className='chat-message-avatar';avatar.textContent=m.role==='user'?'Y':'C';const body=document.createElement('div');body.className='chat-message-content';body.textContent=m.content;row.append(avatar,body);messages.append(row);});
    messages.scrollTop=messages.scrollHeight;
  }
  function addMessage(text) { const chat=active(); if(!chat)return; chat.messages.push({role:'user',content:text}); chat.updated=Date.now(); if(chat.title==='New chat')chat.title=text.trim().slice(0,32)||'New chat'; save(); render(); }
  document.querySelectorAll('[data-open-chat]').forEach(b=>b.addEventListener('click',openChat));
  document.querySelectorAll('[data-close-chat]').forEach(b=>b.addEventListener('click',closeChat));
  $('#newChatButton').addEventListener('click',createChat);
  overlay.addEventListener('click',e=>{if(e.target===overlay)closeChat();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.classList.contains('open'))closeChat();});
  form.addEventListener('submit',e=>{e.preventDefault();const value=input.value.trim();if(!value)return;if(!active())createChat();addMessage(value);input.value='';input.style.height='auto';});
  input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,140)+'px';});
  render();
})();
