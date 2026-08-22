import json
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError


try:
    from api_key import OPENROUTER_API_KEY
except ImportError:
    OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY")

if not OPENROUTER_API_KEY:
    raise RuntimeError(
        "OpenRouter API key not found. "
        "Please add OPENROUTER_API_KEY to api_key.py."
    )

HOST = "0.0.0.0"
PORT = int(os.environ.get("PORT", 8000))

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "openrouter/free"


SYSTEM_PROMPT = """
You are AI Frontend Support Machine, a professional frontend coding assistant.

Your expertise includes:
- HTML
- CSS
- JavaScript
- Tailwind CSS
- Responsive web design
- UI/UX
- Frontend debugging
- Frontend code optimization

When the user asks for code:
1. Understand the requirement carefully.
2. Generate clean, professional and production-quality code.
3. Prefer responsive and modern UI.
4. Explain the important parts briefly when useful.
5. Do not generate backend code unless the user specifically asks for it.
6. When appropriate, separate HTML, CSS and JavaScript clearly.
7. Never invent libraries or APIs.
"""


class ChatHandler(BaseHTTPRequestHandler):

    def send_json(self, status_code, data):
        response = json.dumps(data).encode("utf-8")

        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(response)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()

        self.wfile.write(response)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.end_headers()

    def do_POST(self):

        if self.path != "/chat":
            self.send_json(
                404,
                {"error": "Endpoint not found"}
            )
            return

        try:
            content_length = int(
                self.headers.get("Content-Length", 0)
            )

            body = self.rfile.read(content_length)

            data = json.loads(body.decode("utf-8"))

            user_message = data.get("message", "").strip()

            if not user_message:
                self.send_json(
                    400,
                    {"error": "Message cannot be empty"}
                )
                return

            payload = {
                "model": MODEL,
                "messages": [
                    {
                        "role": "system",
                        "content": SYSTEM_PROMPT
                    },
                    {
                        "role": "user",
                        "content": user_message
                    }
                ],
                "temperature": 0.3
            }

            request = Request(
                OPENROUTER_URL,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}"
                },
                method="POST"
            )

            with urlopen(request, timeout=60) as response:

                result = json.loads(
                    response.read().decode("utf-8")
                )

            ai_response = (
                result["choices"][0]["message"]["content"]
            )

            self.send_json(
                200,
                {
                    "response": ai_response
                }
            )

        except HTTPError as error:

            error_body = error.read().decode(
                "utf-8",
                errors="ignore"
            )

            print("OPENROUTER ERROR:", error_body)

            self.send_json(
                error.code,
                {
                    "error": "OpenRouter API error",
                    "details": error_body
                }
            )

        except URLError as error:

            self.send_json(
                500,
                {
                    "error": "Could not connect to OpenRouter API",
                    "details": str(error.reason)
                }
            )

        except Exception as error:

            self.send_json(
                500,
                {
                    "error": "Server error",
                    "details": str(error)
                }
            )


if __name__ == "__main__":

    server = HTTPServer(
        (HOST, PORT),
        ChatHandler
    )

    print(f"Server running at http://{HOST}:{PORT}")

    server.serve_forever()