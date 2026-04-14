let ws;
let myName = "";
const chatBox = document.getElementById("chat-box");
const userList = document.getElementById("user-list");
const activeCount = document.getElementById("active-count");
const loginModal = document.getElementById("login-modal");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const usernameInput = document.getElementById("username");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("send-btn");
const connectionPill = document.getElementById("connection-pill");
const roomStatus = document.getElementById("room-status");
const yourName = document.getElementById("your-name");
const userAvatar = document.getElementById("user-avatar");
const changeNameBtn = document.getElementById("change-name-btn");

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts.slice(0, 2).map(p => p[0].toUpperCase()).join("");
}

function setConnection(connected) {
  connectionPill.textContent = connected ? "Connected" : "Disconnected";
  connectionPill.classList.toggle("connected", connected);
  connectionPill.classList.toggle("disconnected", !connected);
  roomStatus.textContent = connected ? `Signed in as ${myName}` : "Waiting for login";
}

function scrollToBottom() {
  chatBox.scrollTop = chatBox.scrollHeight;
}

function addMessage({ type, username, text, time }) {
  const row = document.createElement("div");
  row.className = `message-row ${type === "system" ? "system" : username === myName ? "outgoing" : "incoming"}`;

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  if (type === "system") {
    bubble.textContent = text;
  } else {
    const safeName = escapeHtml(username);
    const safeText = escapeHtml(text);
    const isMine = username === myName;
    bubble.innerHTML = `
      <div class="msg-meta">
        <span class="msg-author">${isMine ? "You" : safeName}</span>
        <span class="msg-time">${time || ""}</span>
      </div>
      <div class="msg-text">${safeText}</div>
    `;
  }

  row.appendChild(bubble);
  chatBox.appendChild(row);
  scrollToBottom();
}

function updateUsers(users) {
  userList.innerHTML = "";
  activeCount.textContent = `${users.length} online`;

  if (!users.length) {
    const li = document.createElement("li");
    li.innerHTML = `<span class="muted">No active users</span>`;
    userList.appendChild(li);
    return;
  }

  users.forEach((name) => {
    const li = document.createElement("li");
    const strong = document.createElement("span");
    strong.textContent = name;
    const right = document.createElement("span");
    right.className = "user-dot";
    li.appendChild(strong);
    li.appendChild(right);
    if (name === myName) {
      const mine = document.createElement("span");
      mine.className = "muted";
      mine.textContent = "you";
      li.appendChild(mine);
    }
    userList.appendChild(li);
  });
}

function connect(username) {
  myName = username.trim();
  if (!myName) return;

  loginError.textContent = "";
  loginModal.classList.add("hidden");
  yourName.textContent = myName;
  userAvatar.textContent = initials(myName);

  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  ws = new WebSocket(`${protocol}//${location.hostname}:8765`);

  ws.addEventListener("open", () => {
    setConnection(true);
    ws.send(JSON.stringify({ type: "join", username: myName }));
  });

  ws.addEventListener("message", (event) => {
    let data;
    try {
      data = JSON.parse(event.data);
    } catch {
      return;
    }

    if (data.type === "joined") {
      messageInput.disabled = false;
      sendBtn.disabled = false;
      messageInput.focus();
      addMessage({ type: "system", text: `You joined the chat.` });
    } else if (data.type === "message") {
      addMessage(data);
    } else if (data.type === "system") {
      addMessage(data);
    } else if (data.type === "users") {
      updateUsers(data.users || []);
    } else if (data.type === "error") {
      loginError.textContent = data.message || "Something went wrong.";
      if (data.message && data.message.toLowerCase().includes("already active")) {
        loginModal.classList.remove("hidden");
        messageInput.disabled = true;
        sendBtn.disabled = true;
        setConnection(false);
        ws.close();
      }
    }
  });

  ws.addEventListener("close", () => {
    setConnection(false);
    messageInput.disabled = true;
    sendBtn.disabled = true;
    if (!loginModal.classList.contains("hidden")) {
      loginError.textContent = "Connection closed.";
    }
  });

  ws.addEventListener("error", () => {
    loginError.textContent = "Could not connect to the chat server.";
    loginModal.classList.remove("hidden");
  });
}

function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || !ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify({ type: "message", text }));
  messageInput.value = "";
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  if (!username) {
    loginError.textContent = "Please enter your name.";
    return;
  }
  connect(username);
});

messageForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage();
});

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

changeNameBtn.addEventListener("click", () => {
  loginModal.classList.remove("hidden");
  loginError.textContent = "";
  usernameInput.value = myName;
  usernameInput.focus();
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.close();
  }
});

window.addEventListener("load", () => {
  usernameInput.focus();
  addMessage({ type: "system", text: "Enter your name to join the LAN chat." });
});
