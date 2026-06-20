from typing import Optional

import requests


class MetaSender:
    """
    Envía mensajes por WhatsApp Cloud API.
    """

    def __init__(
        self,
        access_token: str,
        phone_number_id: str,
        api_version: str = "v23.0",
    ):
        if not access_token:
            raise ValueError("Falta META_ACCESS_TOKEN.")

        if not phone_number_id:
            raise ValueError("Falta META_PHONE_NUMBER_ID.")

        self.access_token = access_token
        self.phone_number_id = phone_number_id
        self.api_version = api_version

    @property
    def messages_url(self) -> str:
        return (
            f"https://graph.facebook.com/{self.api_version}/"
            f"{self.phone_number_id}/messages"
        )

    def send_text_message(self, to: str, text: str) -> Optional[dict]:
        """
        Envía un mensaje de texto a un usuario de WhatsApp.
        """
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json",
        }

        payload = {
            "messaging_product": "whatsapp",
            "to": to,
            "type": "text",
            "text": {
                "body": text,
            },
        }

        try:
            response = requests.post(
                self.messages_url,
                headers=headers,
                json=payload,
                timeout=15,
            )

            response.raise_for_status()

            return response.json()

        except requests.RequestException as error:
            print(f"[ERROR META SEND] {error}")

            if hasattr(error, "response") and error.response is not None:
                print(f"[META RESPONSE] {error.response.text}")

            return None