// --- E2E Encryption Functions ---
function xorEncryptDecrypt(text, key) {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return result;
}

function encryptMessage(text, sender, receiver) {
  const key = [sender, receiver].sort().join('-');
  const xorText = xorEncryptDecrypt(text, key);
  return btoa(xorText); // Base64 encode
}

function decryptMessage(encryptedText, sender, receiver) {
  try {
    const key = [sender, receiver].sort().join('-');
    const xorText = atob(encryptedText); // Base64 decode
    return xorEncryptDecrypt(xorText, key);
  } catch (e) {
    return "[Pesan tidak dapat didekripsi]";
  }
}

// --- Socket.IO & Chat Logic ---
const socket = io();

let currentUserId = '';
let activeChatId = '';
let interactedIds = new Set(); // Menyimpan ID yang pernah diajak bicara
let localMessages = []; // Menyimpan chat selama sesi berjalan

async function fetchUsers() {
    try {
        const res = await fetch('/api/users');
        return await res.json();
    } catch(e) {
        console.error('Cannot fetch users', e);
        return {};
    }
}

async function handleLogin() {
  const loginIdInput = document.getElementById('loginId');
  const loginPassInput = document.getElementById('loginPass');
  
  if(!loginIdInput || !loginPassInput) return;

  const id = loginIdInput.value;
  const pass = loginPassInput.value;

  const users = await fetchUsers();

  if (users[id] && users[id] === pass) {
    currentUserId = id;
    
    // Register socket
    socket.emit('login', { userId: id, pass: pass });

    document.getElementById('login-page').style.display = 'none';
    document.getElementById('main-app').style.display = 'flex';
    document.getElementById('user-display').innerText = 'Logged in as: ' + id;
    
    // Load local history for contacts (optional, just IDs)
    loadInteractionHistory();
  } else {
    alert('ID ATAU PASSWORD SALAH!');
  }
}

async function startNewChat() {
  const targetInput = document.getElementById('targetIdInput');
  if(!targetInput) return;
  const target = targetInput.value;
  
  const users = await fetchUsers();

  if (users[target]) {
    if (target === currentUserId) return alert('Anda tidak bisa chat dengan diri sendiri.');

    activeChatId = target;
    interactedIds.add(target);
    saveInteractionHistory();

    updateChatUI();
    renderMessages();
    renderContacts();
    targetInput.value = '';
  } else {
    alert('ID YANG MASUKAN SALAH ATAU TIDAK ADA');
  }
}

function updateChatUI() {
  document.getElementById('chat-with-label').innerText = 'Berbicara dengan: ' + activeChatId;
  document.getElementById('status-indicator').innerText = 'Terhubung';
  document.getElementById('status-indicator').style.color = '#10b981';
  
  const e2eIndicator = document.getElementById('e2ee-indicator');
  if(e2eIndicator) e2eIndicator.style.display = 'inline';
}

function sendMessage() {
  const textInput = document.getElementById('msgText');
  if(!textInput) return;
  const text = textInput.value.trim();
  
  if (!activeChatId || !text) return;

  // 1. Encrypt message E2EE
  const encryptedText = encryptMessage(text, currentUserId, activeChatId);
  
  const msgObj = {
    from: currentUserId,
    to: activeChatId,
    text: encryptedText,
    time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
  };

  // 2. Send via Socket.io
  socket.emit('sendMessage', msgObj);

  // 3. Add to local UI
  msgObj.id = Date.now();
  localMessages.push(msgObj);
  textInput.value = '';

  interactedIds.add(activeChatId);
  saveInteractionHistory();
  renderContacts();
  renderMessages();
}

// Receive message from Socket.io
socket.on('receiveMessage', (msg) => {
    // Only accept if it's for me
    if(msg.to === currentUserId) {
        localMessages.push(msg);
        
        // Add to contacts if new
        interactedIds.add(msg.from);
        saveInteractionHistory();
        renderContacts();

        // Rerender if we are currently chatting with the sender
        if(activeChatId === msg.from) {
            renderMessages();
        }
    }
});

socket.on('system_message', (text) => {
    alert(text); // For example, user is offline
});

function renderMessages() {
  const display = document.getElementById('message-display');
  if(!display) return;
  display.innerHTML = '';
  
  const filtered = localMessages.filter((m) => (m.from === currentUserId && m.to === activeChatId) || (m.from === activeChatId && m.to === currentUserId));

  if (filtered.length === 0) {
    display.innerHTML = '<div class="empty-state">Belum ada pesan. Mulai percakapan pertama Anda!</div>';
    return;
  }

  filtered.forEach((m) => {
    const isSent = m.from === currentUserId;
    // Decrypt E2EE
    const decryptedText = decryptMessage(m.text, currentUserId, activeChatId);

    const div = document.createElement('div');
    div.className = \`msg \${isSent ? 'sent' : 'received'}\`;
    div.innerHTML = \`
              <div>\${decryptedText}</div>
              <div class="msg-meta">
                  <span>\${m.time}</span>
              </div>
          \`;
    display.appendChild(div);
  });
  display.scrollTop = display.scrollHeight;
}

function renderContacts() {
  const list = document.getElementById('contact-list');
  if(!list) return;
  list.innerHTML = interactedIds.size > 0 ? '<h4 style="margin:10px 0">Riwayat Interaksi</h4>' : '';

  interactedIds.forEach((id) => {
    const div = document.createElement('div');
    div.className = \`contact-item \${id === activeChatId ? 'active' : ''}\`;
    div.innerHTML = \`<strong>ID: \${id}</strong><br><small style="color:#94a3b8">Klik untuk buka pesan</small>\`;
    div.onclick = () => {
      activeChatId = id;
      updateChatUI();
      renderMessages();
      renderContacts();
    };
    list.appendChild(div);
  });
}

function saveInteractionHistory() {
  localStorage.setItem(\`history_\${currentUserId}\`, JSON.stringify(Array.from(interactedIds)));
}

function loadInteractionHistory() {
  const saved = localStorage.getItem(\`history_\${currentUserId}\`);
  if (saved) {
    interactedIds = new Set(JSON.parse(saved));
    renderContacts();
  }
}
