import json
from pathlib import Path
from typing import Any, Dict


BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_KNOWLEDGE_PATH = BASE_DIR / "data" / "course_knowledge.json"


def load_course_knowledge(path: Path = DEFAULT_KNOWLEDGE_PATH) -> Dict[str, Any]:
    """
    Carga la base de conocimiento del curso desde un archivo JSON.

    Devuelve un diccionario de Python.
    """
    if not path.exists():
        raise FileNotFoundError(f"No existe el archivo de conocimiento: {path}")

    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def course_knowledge_to_text(course_knowledge: Dict[str, Any]) -> str:
    """
    Convierte la base de conocimiento a texto JSON legible.

    Esto se insertará dentro del system prompt.
    """
    return json.dumps(
        course_knowledge,
        ensure_ascii=False,
        indent=2,
    )


def build_system_prompt(prompt_template: str) -> str:
    """
    Inserta la base de conocimiento dentro del prompt.

    Uso replace() en vez de format() para evitar errores si el prompt
    contiene llaves normales de JSON u otros ejemplos.
    """
    course_knowledge = load_course_knowledge()
    course_knowledge_text = course_knowledge_to_text(course_knowledge)

    return prompt_template.replace(
        "{course_knowledge}",
        course_knowledge_text,
    )