from typing import Dict, List


Message = Dict[str, str]


class ConversationMemory:
    """
    Memoria conversacional en RAM.

    Guarda un historial separado por cliente.
    En WhatsApp, el client_id será el número del usuario.
    En local, usamos un ID fijo como 'cliente_local'.
    """

    def __init__(self, system_prompt: str, max_messages: int = 10):
        self.system_prompt = system_prompt
        self.max_messages = max_messages
        self.histories: Dict[str, List[Message]] = {}

    def get_or_create_history(self, client_id: str) -> List[Message]:
        """
        Si el cliente no existe, crea un historial nuevo con el system prompt.
        Si ya existe, devuelve su historial.
        """
        if client_id not in self.histories:
            self.histories[client_id] = [
                {
                    "role": "system",
                    "content": self.system_prompt,
                }
            ]

        return self.histories[client_id]

    def add_user_message(self, client_id: str, content: str) -> None:
        """
        Agrega un mensaje del usuario al historial.
        """
        history = self.get_or_create_history(client_id)

        history.append(
            {
                "role": "user",
                "content": content,
            }
        )

        self._trim_history(client_id)

    def add_assistant_message(self, client_id: str, content: str) -> None:
        """
        Agrega la respuesta del asistente al historial.
        """
        history = self.get_or_create_history(client_id)

        history.append(
            {
                "role": "assistant",
                "content": content,
            }
        )

        self._trim_history(client_id)

    def get_history(self, client_id: str) -> List[Message]:
        """
        Devuelve el historial completo del cliente.
        """
        return self.get_or_create_history(client_id)

    def reset_history(self, client_id: str) -> None:
        """
        Reinicia la conversación de un cliente.
        """
        self.histories[client_id] = [
            {
                "role": "system",
                "content": self.system_prompt,
            }
        ]

    def _trim_history(self, client_id: str) -> None:
        """
        Mantiene siempre el system prompt y solo los últimos mensajes conversacionales.
        """
        history = self.histories[client_id]

        system_message = history[0]
        conversation_messages = history[1:]

        if len(conversation_messages) > self.max_messages:
            conversation_messages = conversation_messages[-self.max_messages:]

        self.histories[client_id] = [system_message] + conversation_messages

    def debug_history(self, client_id: str) -> str:
        """
        Devuelve el historial en texto para revisar en consola.
        No se usará en WhatsApp, solo para pruebas locales.
        """
        history = self.get_or_create_history(client_id)

        lines = []

        for index, message in enumerate(history):
            role = message["role"]
            content = message["content"]

            if role == "system":
                content = "[SYSTEM PROMPT OCULTO]"

            lines.append(f"{index}. {role}: {content}")

        return "\n".join(lines)