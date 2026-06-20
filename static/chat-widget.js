(function () {
  const currentScript = document.currentScript;

  const API_URL =
    currentScript?.getAttribute("data-api-url") ||
    new URL("/chat", currentScript.src).toString();

  const WIDGET_TITLE =
    currentScript?.getAttribute("data-title") ||
    "Asistente SolidWorks";

  const INITIAL_MESSAGE =
    currentScript?.getAttribute("data-initial-message") ||
    "Hola, puedo ayudarte con dudas sobre el curso de SolidWorks y los paquetes de práctica.";

  let clientId = localStorage.getItem("solidworks_chat_client_id");

  if (!clientId) {
    clientId = "web_" + crypto.randomUUID();
    localStorage.setItem("solidworks_chat_client_id", clientId);
  }

  const styles = `
    #solidworks-chat-button {
      position: fixed;
      right: 24px;
      bottom: 24px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      border: none;
      background: #111827;
      color: white;
      font-size: 24px;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0,0,0,0.25);
      z-index: 99999;
    }

    #solidworks-chat-box {
      position: fixed;
      right: 24px;
      bottom: 96px;
      width: 360px;
      height: 500px;
      background: white;
      border: 1px solid #ddd;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.25);
      display: none;
      flex-direction: column;
      overflow: hidden;
      font-family: Arial, sans-serif;
      z-index: 99999;
    }

    #solidworks-chat-header {
      background: #111827;
      color: white;
      padding: 14px;
      font-weight: bold;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    #solidworks-chat-close {
      background: transparent;
      border: none;
      color: white;
      font-size: 18px;
      cursor: pointer;
    }

    #solidworks-chat-messages {
      flex: 1;
      padding: 12px;
      overflow-y: auto;
      font-size: 14px;
      background: #f9fafb;
    }

    .solidworks-msg {
      margin-bottom: 10px;
      padding: 9px 11px;
      border-radius: 10px;
      max-width: 85%;
      line-height: 1.35;
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    .solidworks-user {
      background: #dbeafe;
      margin-left: auto;
    }

    .solidworks-bot {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      margin-right: auto;
    }

    .solidworks-loading {
      opacity: 0.7;
      font-style: italic;
    }

    #solidworks-chat-input-area {
      display: flex;
      border-top: 1px solid #ddd;
      background: white;
    }

    #solidworks-chat-input {
      flex: 1;
      border: none;
      padding: 12px;
      font-size: 14px;
      outline: none;
    }

    #solidworks-send-button {
      border: none;
      background: #111827;
      color: white;
      padding: 0 16px;
      cursor: pointer;
    }

    #solidworks-send-button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: 480px) {
      #solidworks-chat-box {
        right: 12px;
        left: 12px;
        bottom: 88px;
        width: auto;
        height: 70vh;
      }

      #solidworks-chat-button {
        right: 18px;
        bottom: 18px;
      }
    }
  `;

  const html = `
    <button id="solidworks-chat-button" aria-label="Abrir chat">💬</button>

    <div id="solidworks-chat-box">
      <div id="solidworks-chat-header">
        <span>${escapeHtml(WIDGET_TITLE)}</span>
        <button id="solidworks-chat-close" aria-label="Cerrar chat">×</button>
      </div>

      <div id="solidworks-chat-messages">
        <div class="solidworks-msg solidworks-bot">
          ${escapeHtml(INITIAL_MESSAGE)}
        </div>
      </div>

      <div id="solidworks-chat-input-area">
        <input id="solidworks-chat-input" type="text" placeholder="Escribe tu pregunta..." />
        <button id="solidworks-send-button">Enviar</button>
      </div>
    </div>
  `;

  const styleTag = document.createElement("style");
  styleTag.textContent = styles;
  document.head.appendChild(styleTag);

  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);

  const chatButton = document.getElementById("solidworks-chat-button");
  const chatBox = document.getElementById("solidworks-chat-box");
  const closeButton = document.getElementById("solidworks-chat-close");
  const chatMessages = document.getElementById("solidworks-chat-messages");
  const chatInput = document.getElementById("solidworks-chat-input");
  const sendButton = document.getElementById("solidworks-send-button");

  chatButton.addEventListener("click", () => {
    const isOpen = chatBox.style.display === "flex";
    chatBox.style.display = isOpen ? "none" : "flex";

    if (!isOpen) {
      chatInput.focus();
    }
  });

  closeButton.addEventListener("click", () => {
    chatBox.style.display = "none";
  });

  sendButton.addEventListener("click", sendMessage);

  chatInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      sendMessage();
    }
  });

  function addMessage(text, type, extraClass = "") {
    const div = document.createElement("div");
    div.className = `solidworks-msg ${type} ${extraClass}`.trim();
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }

  async function sendMessage() {
    const message = chatInput.value.trim();

    if (!message) {
      return;
    }

    addMessage(message, "solidworks-user");
    chatInput.value = "";
    sendButton.disabled = true;

    const loadingMessage = addMessage("Escribiendo...", "solidworks-bot", "solidworks-loading");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          client_id: clientId,
          message: message
        })
      });

      if (!response.ok) {
        throw new Error("Error HTTP: " + response.status);
      }

      const data = await response.json();

      loadingMessage.remove();
      addMessage(data.answer, "solidworks-bot");

    } catch (error) {
      loadingMessage.remove();
      addMessage("No pude responder en este momento. Intenta de nuevo más tarde.", "solidworks-bot");
      console.error(error);

    } finally {
      sendButton.disabled = false;
      chatInput.focus();
    }
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
})();