from typing import List, Dict

from openai import OpenAI


Message = Dict[str, str]


class LLMEngine:
    """
    Motor de inferencia.

    Recibe un historial de conversación y devuelve una respuesta en texto plano.
    """

    def __init__(self, api_key: str, model: str, temperature: float = 0.2):
        if not api_key:
            raise ValueError("Falta OPENAI_API_KEY.")

        self.client = OpenAI(api_key=api_key)
        self.model = model
        self.temperature = temperature

    def generate_answer(self, messages: List[Message]) -> str:
        """
        Envía el historial al modelo y devuelve la respuesta.
        """
        try:
            response = self.client.responses.create(
                model=self.model,
                input=messages,
                temperature=self.temperature,
            )

            answer = response.output_text.strip()

            if not answer:
                return "Disculpa, no pude generar una respuesta en este momento."

            return answer

        except Exception as error:
            print(f"[ERROR LLM] {error}")
            return "Disculpa, tuve un problema para responder. Un asesor puede ayudarte con esa información."