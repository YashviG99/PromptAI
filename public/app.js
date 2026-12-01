const $ = id => document.getElementById(id);
const STORAGE_KEY = "promptai_conversations_v2";
let conversations = loadConversations();
let activeId = null;
let busy = false;
let toastTimer;

function loadConversations() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations)); }
  catch { showToast("Browser storage is full. Older chats may not be saved."); }
}
function current() { return conversations.find(c => c.id === activeId); }
function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 3000);
}
function openChat() {
  $("chatOverlay").classList.add("open");
  $("chatOverlay").setAttribute("aria-hidden", "false");
  if (!activeId && conversations.length) activeId = conversations[0].id;
  render();
  setTimeout(() => $("promptInput").focus(), 100);
}
function closeChat() {
  $("chatOverlay").classList.remove("open");
  $("chatOverlay").setAttribute("aria-hidden", "true");
}
function newConversation() {
  const chat = { id: id(), title: "New conversation", messages: [], updatedAt: Date.now() };
  conversations.unshift(chat);
  activeId = chat.id;
  save(); render();
  $("promptInput").focus();
}
function renderHistory() {
  const list = $("chatList");
  list.innerHTML = "";
  conversations.forEach(chat => {
    const row = document.createElement("div");
    row.className = "chat-item" + (chat.id === activeId ? " active" : "");
    const title = document.createElement("span");
    title.className = "chat-title";
    title.textContent = "▤  " + chat.title;
    title.onclick = () => { activeId = chat.id; render(); };
    const del = document.createElement("button");
    del.className = "delete-chat"; del.textContent = "×"; del.title = "Delete chat";
    del.onclick = e => {
      e.stopPropagation();
      conversations = conversations.filter(c => c.id !== chat.id);
      if (activeId === chat.id) activeId = conversations[0]?.id || null;
      save(); render();
    };
    row.append(title, del); list.append(row);
  });
}
function addMessage(role, text, temporary = false) {
  const row = document.createElement("div");
  row.className = "message " + (role === "user" ? "user" : "assistant");
  const avatar = document.createElement("div"); avatar.className = "avatar";
  avatar.textContent = role === "user" ? "Y" : "✦";
  const body = document.createElement("div"); body.className = "message-body";
  const name = document.createElement("div"); name.className = "message-name";
  name.textContent = role === "user" ? "YOU" : "PROMPTAI";
  const content = document.createElement("div"); content.className = "message-text";
  content.textContent = text;
  body.append(name, content); row.append(avatar, body);
  if (temporary) row.dataset.temporary = "true";
  $("messages").append(row);
  $("messages").scrollTop = $("messages").scrollHeight;
  return row;
}
function render() {
  renderHistory();
  const chat = current();
  $("chatWelcome").style.display = chat?.messages.length ? "none" : "block";
  $("messages").querySelectorAll(".message").forEach(el => el.remove());
  if (chat) chat.messages.forEach(m => addMessage(m.role, m.text));
}
async function sendPrompt(raw) {
  if (busy) return;
  const prompt = raw.trim();
  if (!prompt) { toast("Please type a question first."); return; }
  if (!activeId) newConversation();
  const chat = current();
  chat.messages.push({ role: "user", text: prompt });
  if (chat.title === "New conversation") {
    chat.title = prompt.slice(0, 31) + (prompt.length > 31 ? "…" : "");
  }
  chat.updatedAt = Date.now();
  save(); render();
  $("promptInput").value = "";
  $("promptInput").style.height = "auto";
  busy = true; $("sendBtn").disabled = true;
  addMessage("model", "Thinking…");
  try {
    const history = chat.messages.slice(0, -1).slice(-12).map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      text: m.text
    }));
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, history })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The request could not be completed.");
    chat.messages.push({ role: "assistant", text: data.answer });
  } catch (error) {
    chat.messages.push({ role: "assistant", text: "⚠ " + error.message });
  } finally {
    chat.updatedAt = Date.now();
    save();
    busy = false; $("sendBtn").disabled = false;
    render(); $("promptInput").focus();
  }
}

["headerStart", "heroStart", "featureStart", "secondStart"].forEach(key => {
  $(key).addEventListener("click", openChat);
});
$("closeChat").onclick = closeChat;
$("newChat").onclick = newConversation;
$("clearHistory").onclick = () => {
  if (!conversations.length) return toast("No saved conversations yet.");
  if (confirm("Clear all saved conversations?")) {
    conversations = []; activeId = null; save(); render(); toast("Chat history cleared.");
  }
};
$("promptForm").addEventListener("submit", e => {
  e.preventDefault();
  sendPrompt($("promptInput").value);
});
$("promptInput").addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault(); $("promptForm").requestSubmit();
  }
});
$("promptInput").addEventListener("input", e => {
  e.target.style.height = "auto";
  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
});
document.querySelectorAll(".quick-prompts button").forEach(btn => {
  btn.onclick = () => sendPrompt(btn.dataset.prompt);
});
$("chatOverlay").addEventListener("click", e => {
  if (e.target === $("chatOverlay")) closeChat();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeChat();
});
if (conversations.length) activeId = conversations[0].id;
