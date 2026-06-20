import os

from dotenv import load_dotenv

from prompts.business_prompt import SYSTEM_PROMPT
from modules.course_knowledge import build_system_prompt
from modules.conversation_memory import ConversationMemory
from modules.llm_engine import LLMEngine


def main():
    load_dotenv()

    api_key = os.getenv("OPENAI_API_KEY")
    model = os.getenv("LLM_MODEL", "gpt-4.1-mini")
    max_history_messages = int(os.getenv("MAX_HISTORY_MESSAGES", "10"))

    system_prompt = build_system_prompt(SYSTEM_PROMPT)

    memory = ConversationMemory(
        system_prompt=system_prompt,
        max_messages=max_history_messages,
    )

    llm = LLMEngine(
        api_key=api_key,
        model=model,
        temperature=0.2,
    )

    client_id = "cliente_local"

    print("Bot local del curso de SolidWorks")
    print("Comandos:")
    print("- salir: cerrar el bot")
    print("- historial: ver memoria actual")
    print("- reset: borrar memoria local\n")

    while True:
        user_text = input("Cliente: ").strip()

        if not user_text:
            continue

        command = user_text.lower()

        if command in ["salir", "exit", "quit"]:
            print("Bot finalizado.")
            break

        if command == "historial":
            print("\n--- HISTORIAL ---")
            print(memory.debug_history(client_id))
            print("-----------------\n")
            continue

        if command == "reset":
            memory.reset_history(client_id)
            print("Memoria reiniciada.\n")
            continue

        memory.add_user_message(
            client_id=client_id,
            content=user_text,
        )

        history = memory.get_history(client_id)

        answer = llm.generate_answer(history)

        memory.add_assistant_message(
            client_id=client_id,
            content=answer,
        )

        print(f"Asistente: {answer}\n")


if __name__ == "__main__":
    main()