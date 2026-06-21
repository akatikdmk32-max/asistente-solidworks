(function () {
  const currentScript = document.currentScript;

  const API_URL =
    currentScript?.getAttribute("data-api-url") ||
    new URL("/chat", currentScript.src).toString();

  const WIDGET_TITLE =
    currentScript?.getAttribute("data-title") ||
    "Asistente Virtual";

  const INITIAL_MESSAGE =
    currentScript?.getAttribute("data-initial-message") ||
    "Hola, puedo ayudarte con dudas sobre el paquete de 77 planos y videos de SolidWorks.";

  const AVATAR_URL =
    currentScript?.getAttribute("data-avatar-url") ||
    new URL("/static/avatar.png", currentScript.src).toString();

  const LAUNCHER_LABEL_TEXT =
    currentScript?.getAttribute("data-label") ||
    "Pregunta aquí";

  const LABEL_HIDE_DELAY_MS =
    Number(currentScript?.getAttribute("data-label-hide-ms")) || 6000;

  let clientId = localStorage.getItem("solidworks_chat_client_id");

  if (!clientId) {
    clientId = "web_" + crypto.randomUUID();
    localStorage.setItem("solidworks_chat_client_id", clientId);
  }

  const styles = `
#solidworks-chat-launcher {
  position: fixed;
  right: 24px;
  bottom: 24px;
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 99999;
}

#solidworks-chat-label {
  background: linear-gradient(135deg, #2563eb 0%, #a78bfa 100%);
  color: white;
  padding: 10px 13px;
  border-radius: 999px;
  font-family: Arial, sans-serif;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.25);
  white-space: nowrap;
  opacity: 1;
  transform: translateX(0);
  transition: opacity 0.3s ease, transform 0.3s ease, visibility 0.3s ease;
  pointer-events: none;
}

#solidworks-chat-label.solidworks-hidden {
  opacity: 0;
  transform: translateX(8px);
  visibility: hidden;
}

#solidworks-chat-button {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #2563eb 0%, #a78bfa 100%);
  color: white;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.30);
  padding: 0;
  overflow: hidden;
}

#solidworks-chat-button img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

#solidworks-chat-button-fallback {
  display: none;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

#solidworks-chat-box {
  position: fixed;
  right: 24px;
  bottom: 100px;
  width: 360px;
  height: 500px;
  background: #fbfdff;
  border: 1px solid #dbeafe;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(37, 99, 235, 0.18);
  display: none;
  flex-direction: column;
  overflow: hidden;
  font-family: Arial, sans-serif;
  z-index: 99999;
}

#solidworks-chat-header {
  background: linear-gradient(135deg, #2563eb 0%, #a78bfa 100%);
  color: white;
  padding: 14px;
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

#solidworks-chat-header-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

#solidworks-chat-header-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.45);
  flex-shrink: 0;
  background: #ffffff;
}

#solidworks-chat-header-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

#solidworks-chat-close {
  background: transparent;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  flex-shrink: 0;
}

#solidworks-chat-messages {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  font-size: 14px;
  background: #f8fbff;
  text-align: left !important;
}

.solidworks-message-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 10px;
}

.solidworks-row-user {
  justify-content: flex-end;
}

.solidworks-row-bot {
  justify-content: flex-start;
}

.solidworks-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #dbeafe;
  flex-shrink: 0;
  background: #ffffff;
}

.solidworks-msg {
  padding: 9px 11px;
  border-radius: 10px;
  max-width: 85%;
  line-height: 1.35;
  white-space: pre-line;
  overflow-wrap: break-word;
  word-wrap: break-word;
  text-align: left !important;
  box-sizing: border-box;
  font-family: Arial, sans-serif;
}

.solidworks-user {
  background: #dbeafe;
  color: #111827;
  margin-left: auto;
}

.solidworks-bot {
  background: #ffffff;
  color: #111827;
  border: 1px solid #dbeafe;
  margin-right: auto;
}

.solidworks-loading {
  opacity: 0.7;
  font-style: italic;
}

#solidworks-chat-input-area {
  display: flex;
  border-top: 1px solid #dbeafe;
  background: #fbfdff;
}

#solidworks-chat-input {
  flex: 1;
  border: none;
  padding: 12px;
  font-size: 14px;
  outline: none;
  font-family: Arial, sans-serif;
  background: #fbfdff;
  color: #111827;
}

#solidworks-chat-input::placeholder {
  color: #6b7280;
}

#solidworks-send-button {
  border: none;
  background: linear-gradient(135deg, #2563eb 0%, #a78bfa 100%);
  color: white;
  padding: 0 16px;
  cursor: pointer;
  font-family: Arial, sans-serif;
  font-weight: 600;
}

#solidworks-send-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 480px) {
  #solidworks-chat-box {
    right: 12px;
    left: 12px;
    bottom: 92px;
    width: auto;
    height: 70vh;
  }

  #solidworks-chat-launcher {
    right: 18px;
    bottom: 18px;
  }

  #solidworks-chat-label {
    font-size: 13px;
    padding: 9px 12px;
  }
}
`;

  const styleTag = document.createElement("style");
  styleTag.textContent = styles;
  document.head.appendChild(styleTag);

  const launcher = document.createElement("div");
  launcher.id = "solidworks-chat-launcher";

  const launcherLabel = document.createElement("div");
  launcherLabel.id = "solidworks-chat-label";
  launcherLabel.textContent = LAUNCHER_LABEL_TEXT;

  const chatButton = document.createElement("button");
  chatButton.id = "solidworks-chat-button";
  chatButton.setAttribute("aria-label", "Abrir chat");

  const buttonAvatar = document.createElement("img");
  buttonAvatar.id = "solidworks-chat-button-avatar";
  buttonAvatar.src = AVATAR_URL;
  buttonAvatar.alt = "Asistente";

  const buttonFallback = document.createElement("span");
  buttonFallback.id = "solidworks-chat-button-fallback";
  buttonFallback.textContent = "💬";

  chatButton.appendChild(buttonAvatar);
  chatButton.appendChild(buttonFallback);

  launcher.appendChild(launcherLabel);
  launcher.appendChild(chatButton);

  const chatBox = document.createElement("div");
  chatBox.id = "solidworks-chat-box";

  const header = document.createElement("div");
  header.id = "solidworks-chat-header";

  const headerProfile = document.createElement("div");
  headerProfile.id = "solidworks-chat-header-profile";

  const headerAvatar = document.createElement("img");
  headerAvatar.id = "solidworks-chat-header-avatar";
  headerAvatar.src = AVATAR_URL;
  headerAvatar.alt = "Asistente";

  const headerTitle = document.createElement("span");
  headerTitle.id = "solidworks-chat-header-title";
  headerTitle.textContent = WIDGET_TITLE;

  headerProfile.appendChild(headerAvatar);
  headerProfile.appendChild(headerTitle);

  const closeButton = document.createElement("button");
  closeButton.id = "solidworks-chat-close";
  closeButton.setAttribute("aria-label", "Cerrar chat");
  closeButton.textContent = "×";

  header.appendChild(headerProfile);
  header.appendChild(closeButton);

  const chatMessages = document.createElement("div");
  chatMessages.id = "solidworks-chat-messages";

  const inputArea = document.createElement("div");
  inputArea.id = "solidworks-chat-input-area";

  const chatInput = document.createElement("input");
  chatInput.id = "solidworks-chat-input";
  chatInput.type = "text";
  chatInput.placeholder = "Escribe tu pregunta...";

  const sendButton = document.createElement("button");
  sendButton.id = "solidworks-send-button";
  sendButton.textContent = "Enviar";

  inputArea.appendChild(chatInput);
  inputArea.appendChild(sendButton);

  chatBox.appendChild(header);
  chatBox.appendChild(chatMessages);
  chatBox.appendChild(inputArea);

  document.body.appendChild(launcher);
  document.body.appendChild(chatBox);

  let labelTimeout = null;

  function hideLauncherLabel() {
    launcherLabel.classList.add("solidworks-hidden");

    if (labelTimeout) {
      clearTimeout(labelTimeout);
      labelTimeout = null;
    }
  }

  if (LABEL_HIDE_DELAY_MS > 0) {
    labelTimeout = setTimeout(hideLauncherLabel, LABEL_HIDE_DELAY_MS);
  }

  buttonAvatar.addEventListener("error", () => {
    buttonAvatar.style.display = "none";
    buttonFallback.style.display = "flex";
  });

  headerAvatar.addEventListener("error", () => {
    headerAvatar.style.display = "none";
  });

  chatButton.addEventListener("click", () => {
    const isOpen = chatBox.style.display === "flex";
    chatBox.style.display = isOpen ? "none" : "flex";

    hideLauncherLabel();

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

  addMessage(INITIAL_MESSAGE, "solidworks-bot");

  function addMessage(text, type, extraClass = "") {
    const row = document.createElement("div");
    const isUser = type === "solidworks-user";

    row.className = isUser
      ? "solidworks-message-row solidworks-row-user"
      : "solidworks-message-row solidworks-row-bot";

    if (!isUser) {
      const avatar = document.createElement("img");
      avatar.className = "solidworks-avatar";
      avatar.src = AVATAR_URL;
      avatar.alt = "Asistente";

      avatar.addEventListener("error", () => {
        avatar.style.display = "none";
      });

      row.appendChild(avatar);
    }

    const bubble = document.createElement("div");
    bubble.className = `solidworks-msg ${type} ${extraClass}`.trim();
    bubble.textContent = text;

    row.appendChild(bubble);
    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return row;
  }

  async function sendMessage() {
    const message = chatInput.value.trim();

    if (!message) {
      return;
    }

    addMessage(message, "solidworks-user");
    chatInput.value = "";
    sendButton.disabled = true;

    const loadingMessage = addMessage(
      "Escribiendo...",
      "solidworks-bot",
      "solidworks-loading"
    );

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
      addMessage(
        "No pude responder en este momento. Intenta de nuevo más tarde.",
        "solidworks-bot"
      );
      console.error(error);
    } finally {
      sendButton.disabled = false;
      chatInput.focus();
    }
  }
})();