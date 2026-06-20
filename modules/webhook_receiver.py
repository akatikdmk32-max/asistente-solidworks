from typing import Any, Dict, Optional


def verify_meta_webhook(
    mode: Optional[str],
    verify_token: Optional[str],
    challenge: Optional[str],
    expected_token: str,
) -> Optional[str]:
    """
    Verifica el webhook de Meta.

    Meta envía:
    - hub.mode
    - hub.verify_token
    - hub.challenge

    Si el token coincide, se devuelve el challenge.
    Si no coincide, se devuelve None.
    """
    if mode == "subscribe" and verify_token == expected_token:
        return challenge

    return None


def extract_text_message(payload: Dict[str, Any]) -> Optional[Dict[str, str]]:
    """
    Extrae un mensaje de texto desde el payload de WhatsApp Cloud API.

    Devuelve:
    {
        "client_id": "...",
        "message_id": "...",
        "text": "..."
    }

    Si el evento no es mensaje de texto, devuelve None.
    """
    try:
        entry = payload.get("entry", [])
        if not entry:
            return None

        changes = entry[0].get("changes", [])
        if not changes:
            return None

        value = changes[0].get("value", {})

        messages = value.get("messages", [])
        if not messages:
            return None

        message = messages[0]

        message_type = message.get("type")
        if message_type != "text":
            return None

        client_id = message.get("from")
        message_id = message.get("id")
        text = message.get("text", {}).get("body")

        if not client_id or not text:
            return None

        return {
            "client_id": client_id,
            "message_id": message_id or "",
            "text": text.strip(),
        }

    except (KeyError, IndexError, TypeError):
        return None