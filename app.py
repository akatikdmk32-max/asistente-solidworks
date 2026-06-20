import os
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi.staticfiles import StaticFiles

from prompts.business_prompt import SYSTEM_PROMPT
from modules.course_knowledge import build_system_prompt
from modules.conversation_memory import ConversationMemory
from modules.llm_engine import LLMEngine


load_dotenv()

app = FastAPI(
    title="Asistente Curso Diego Gaona",
    description="Asistente web para responder preguntas sobre cursos y paquetes de SolidWorks.",
    version="0.3.0",
)
app.mount("/static", StaticFiles(directory="static"), name="static")

class ChatRequest(BaseModel):
    client_id: Optional[str] = "visitante_web"
    message: str


class ChatResponse(BaseModel):
    client_id: str
    answer: str


allowed_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5500,http://127.0.0.1:5500,https://www.cursodiegogaona.com,https://cursodiegogaona.com"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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


@app.get("/")
def home():
    return {
        "status": "ok",
        "message": "Asistente web activo",
    }


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    client_id = request.client_id or "visitante_web"
    user_text = request.message.strip()

    if not user_text:
        return ChatResponse(
            client_id=client_id,
            answer="Escribe un mensaje para poder ayudarte.",
        )

    answer = process_user_message(
        client_id=client_id,
        user_text=user_text,
    )

    return ChatResponse(
        client_id=client_id,
        answer=answer,
    )


@app.get("/history/{client_id}")
def get_history(client_id: str):
    return {
        "client_id": client_id,
        "history": memory.get_history(client_id),
    }


@app.post("/reset/{client_id}")
def reset_history(client_id: str):
    memory.reset_history(client_id)

    return {
        "client_id": client_id,
        "status": "memory_reset",
    }


def process_user_message(client_id: str, user_text: str) -> str:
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

    return answer