#!/usr/bin/env python3
"""Serviço local da guIA Vital.

Expõe POST /api/chat e mantém as credenciais no servidor. A resposta usa
somente a base documental versionada e revisada em knowledge_base/.
"""
from __future__ import annotations

import json
import os
import unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
KNOWLEDGE_PATH = ROOT / "knowledge_base" / "knowledge-base.json"
MAX_MESSAGE_LENGTH = 1200
MAX_BODY_LENGTH = 12000


def load_env_file() -> None:
    """Carrega variáveis simples de .env.local sem expor segredos no código."""
    for path in (ROOT / ".env.local", ROOT / ".env"):
        if not path.exists():
            continue
        for raw_line in path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def load_knowledge() -> dict:
    return json.loads(KNOWLEDGE_PATH.read_text(encoding="utf-8"))


def protocol_context(knowledge: dict) -> str:
    blocks = []
    for protocol in knowledge.get("protocols", []):
        references = " | ".join(
            f"{ref['label']} — {ref['locator']} — {ref['url']}"
            for ref in protocol.get("references", [])
        )
        steps = " ".join(
            f"{index}. {step}" for index, step in enumerate(protocol.get("steps", []), 1)
        )
        blocks.append("\n".join([
            f"PROTOCOLO: {protocol['title']}",
            f"RESUMO: {protocol['summary']}",
            f"PASSOS: {steps}",
            f"EVITAR: {protocol['avoid']}",
            f"BASE: {protocol['source_reference']}",
            f"REFERÊNCIAS DOCUMENTADAS: {references}",
        ]))
    return "\n\n".join(blocks)


def system_prompt(knowledge: dict) -> str:
    return "\n".join([
        "Você é a guIA, assistente educativa do GuIA Vital, em português brasileiro.",
        "Sua função é explicar somente os cinco protocolos fornecidos no contexto: engasgo, queimadura, sangramento, convulsão e desmaio.",
        "Use exclusivamente o contexto versionado e as referências institucionais documentadas nele. Não invente condutas, não complemente com conhecimento externo e não transforme uma inferência em protocolo.",
        "Nunca faça diagnóstico, prescrição, indicação de medicamentos, doses ou avaliação de gravidade como se fosse profissional.",
        "Se a pergunta estiver fora dos cinco temas, responda que o escopo é limitado a esses protocolos.",
        "Se a pessoa descrever uma emergência atual, comece orientando a ligar para o SAMU 192 e seguir as instruções do atendente. Não faça chamadas automaticamente.",
        "Responda de forma curta, calma e clara. Use passos numerados quando explicar uma sequência.",
        "Quando usar um protocolo, finalize com uma linha curta no formato: Base: [referência correspondente].",
        "Deixe claro que o GuIA Vital é educativo e que o conteúdo ainda depende de revisão profissional.",
        "\nCONTEXTO VERSIONADO:\n" + protocol_context(knowledge),
    ])


def normalize_text(value: str) -> str:
    without_accents = "".join(
        char for char in unicodedata.normalize("NFD", value)
        if unicodedata.category(char) != "Mn"
    )
    return without_accents.lower()


TOPIC_KEYWORDS = {
    "engasgo": ("engasgo", "engasgou", "engasgando", "sufocando", "objeto na garganta"),
    "queimadura": ("queimadura", "queimou", "queimando", "fogo", "agua quente"),
    "sangramento": ("sangramento", "sangrando", "sangue", "hemorragia", "ferida", "corte"),
    "convulsao": ("convulsao", "convulsionando", "crise", "epilepsia"),
    "desmaio": ("desmaio", "desmaiou", "desmaiada", "desmaiado", "inconsciente", "desfalecimento"),
}


def local_fallback(message: str, protocol_id: str | None, knowledge: dict) -> str:
    normalized = normalize_text(message)
    protocols = knowledge.get("protocols", [])
    protocol_id_by_topic = next(
        (topic for topic, keywords in TOPIC_KEYWORDS.items() if any(keyword in normalized for keyword in keywords)),
        None,
    )
    protocol = next((item for item in protocols if item["id"] == protocol_id_by_topic), None)
    if protocol is None:
        protocol = next((item for item in protocols if normalize_text(item["title"]) in normalized), None)
    if protocol is None:
        protocol = next((item for item in protocols if item["id"] == protocol_id), None)
    if protocol is None:
        return "Posso ajudar somente com engasgo, queimadura, sangramento, convulsão ou desmaio. Em uma emergência real, ligue para o SAMU pelo 192."
    steps = "\n".join(f"{i}. {step}" for i, step in enumerate(protocol["steps"], 1))
    return (
        f"Se isso está acontecendo agora, ligue para o SAMU 192 e siga as instruções do atendente.\n\n"
        f"**Protocolo de {protocol['title']}**\n{steps}\n\n"
        f"Evite: {protocol['avoid']}\n\n"
        "Esta é uma resposta local baseada no conteúdo versionado e não substitui atendimento profissional."
    )


def extract_text(payload: dict) -> str:
    content = (((payload.get("choices") or [{}])[0]).get("message") or {}).get("content")
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        return " ".join(part.get("text", "") for part in content if isinstance(part, dict)).strip()
    return ""


def ask_model(message: str, history: list[dict], knowledge: dict) -> str:
    is_gemini = bool(os.getenv("GEMINI_API_KEY"))
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("BUILT_IN_FORGE_API_KEY")
    api_url = os.getenv("GEMINI_API_URL") or os.getenv("BUILT_IN_FORGE_API_URL")
    if is_gemini and not api_url:
        api_url = "https://generativelanguage.googleapis.com/v1beta/openai/"
    if not api_url or not api_key:
        raise RuntimeError("Credenciais do modelo não configuradas.")
    endpoint = api_url.rstrip("/")
    if not endpoint.endswith(("/v1", "/v1beta/openai", "/chat/completions")):
        endpoint += "/v1"
    if not endpoint.endswith("/chat/completions"):
        endpoint += "/chat/completions"
    model = os.getenv("GUIAVITAL_MODEL") or ("gemini-3.5-flash-lite" if is_gemini else "gpt-6-luna")
    messages = [{"role": "system", "content": system_prompt(knowledge)}]
    messages.extend({"role": turn["role"], "content": turn["content"][:1200]} for turn in history[-6:])
    messages.append({"role": "user", "content": message})
    request_payload = {
        "model": model,
        "messages": messages,
        "max_completion_tokens": 650,
    }
    if is_gemini:
        request_payload["reasoning_effort"] = "low"
    else:
        request_payload["reasoning"] = {"effort": "low"}
    body = json.dumps(request_payload).encode("utf-8")
    request = Request(endpoint, data=body, headers={
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }, method="POST")
    try:
        with urlopen(request, timeout=45) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")[:300]
        raise RuntimeError(f"API retornou HTTP {error.code}: {detail}") from error
    except (URLError, TimeoutError) as error:
        raise RuntimeError("O serviço da guIA não respondeu.") from error
    reply = extract_text(payload)
    if not reply:
        raise RuntimeError("A guIA não retornou uma resposta válida.")
    return reply


class AssistantHandler(BaseHTTPRequestHandler):
    server_version = "GuIA-Vital-Assistant/1.0"

    def _send(self, status: int, payload: dict) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self) -> None:
        if self.path != "/api/chat":
            self._send(404, {"error": "Rota não encontrada."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > MAX_BODY_LENGTH:
                raise ValueError("Corpo da requisição inválido.")
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            message = str(body.get("message", "")).strip()[:MAX_MESSAGE_LENGTH]
            if not message:
                self._send(400, {"error": "Digite uma pergunta para a guIA."})
                return
            protocol_id = body.get("protocolId") if isinstance(body.get("protocolId"), str) else None
            history = [
                turn for turn in body.get("history", [])[-6:]
                if isinstance(turn, dict) and turn.get("role") in {"user", "assistant"} and isinstance(turn.get("content"), str)
            ]
            knowledge = load_knowledge()
            try:
                reply = ask_model(message, history, knowledge)
                self._send(200, {"reply": reply, "mode": "ai"})
            except RuntimeError as error:
                print(f"[assistant] usando fallback local: {error}", flush=True)
                self._send(200, {"reply": local_fallback(message, protocol_id, knowledge), "mode": "local"})
        except (ValueError, json.JSONDecodeError) as error:
            self._send(400, {"error": str(error)})
        except Exception:
            self._send(500, {"error": "Não foi possível consultar a guIA."})

    def log_message(self, format: str, *args: object) -> None:
        print(f"[assistant] {format % args}", flush=True)


def main() -> None:
    load_env_file()
    host = os.getenv("GUIAVITAL_ASSISTANT_HOST", "127.0.0.1")
    port = int(os.getenv("GUIAVITAL_ASSISTANT_PORT", "8001"))
    load_knowledge()
    server = ThreadingHTTPServer((host, port), AssistantHandler)
    print(f"[assistant] guIA Python em http://{host}:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
