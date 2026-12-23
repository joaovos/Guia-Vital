#!/usr/bin/env python3
"""Serviço local da guIA Vital.

Expõe POST /api/chat e mantém as credenciais no servidor. A resposta usa
somente os protocolos versionados em knowledge_base/knowledge-base.json.
"""
from __future__ import annotations

import json
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

try:
    from rag_engine import normalizar_texto
except ImportError:
    from server.rag_engine import normalizar_texto

ROOT = Path(__file__).resolve().parents[1]
MAX_MESSAGE_LENGTH = 4000
MAX_BODY_LENGTH = 32000
DEFAULT_LOCAL_ORIGINS = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
}
ALLOWED_ORIGINS: set[str] = set(DEFAULT_LOCAL_ORIGINS)
PROTOCOLS_PATH = ROOT / "knowledge_base" / "knowledge-base.json"
CIATOX_URL = "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/ciatox"
FOLLOWUP_WARNING = (
    "Em situação real com risco grave, ligue imediatamente para o SAMU 192 ou para os Bombeiros 193."
)

_PROTOCOLS: dict[str, dict] | None = None

PROTOCOL_KEYWORDS: dict[str, tuple[str, ...]] = {
    "engasgo": ("engasg", "sufoc", "ental"),
    "queimadura": ("queimadur", "queimou", "escaldadur", "escaldou"),
    "sangramento": ("sangr", "sangue", "hemorrag", "corte profundo", "ferida sangr"),
    "convulsao": ("convuls", "epilep", "crise convuls"),
    "desmaio": ("desmai", "desmaio", "apagou", "perdeu a consciencia", "inconsciente"),
    "animais-peconhentos": (
        "animal peconhento",
        "animal venenoso",
        "peconhent",
        "cobra",
        "serpente",
        "jararaca",
        "cascavel",
        "escorpiao",
        "escorpioe",
        "aranha",
        "lacraia",
        "taturana",
        "picad",
        "ferroad",
        "ferrao",
        "torniquete",
        "veneno de cobra",
    ),
}

FOLLOWUP_PREFIXES = (
    "e se", "posso", "devo", "quanto", "quantos", "como", "mas",
    "nao", "qual", "quais", "onde", "isso", "ele", "ela", "crianca", "bebe",
)

UNSUPPORTED_INGESTION_TERMS = (
    "agua sanitaria",
    "cloro",
    "detergente",
    "produto de limpeza",
    "desinfetante",
    "removedor",
    "soda caustica",
)

INGESTION_ACTIONS = (
    "tomou",
    "ingeriu",
    "bebeu",
    "engoliu",
    "ingestao",
    "ingerir",
)


def load_env_file() -> None:
    """Carrega variáveis simples de .env.local sem expor segredos no código."""
    for path in (
        ROOT / ".env.local",
        ROOT / ".env",
        ROOT.parent / ".env.local",
    ):
        if not path.exists():
            continue
        for raw_line in path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def load_protocols() -> dict[str, dict]:
    global _PROTOCOLS
    if _PROTOCOLS is None:
        payload = json.loads(PROTOCOLS_PATH.read_text(encoding="utf-8"))
        _PROTOCOLS = {
            protocol["id"]: protocol
            for protocol in payload.get("protocols", [])
            if isinstance(protocol, dict) and isinstance(protocol.get("id"), str)
        }
    return _PROTOCOLS


def detect_protocols(message: str) -> list[str]:
    normalized = normalizar_texto(message)
    found: list[str] = []
    for protocol_id, keywords in PROTOCOL_KEYWORDS.items():
        if protocol_id not in load_protocols():
            continue
        if any(
            re.search(rf"\b{re.escape(keyword)}\w*\b", normalized)
            for keyword in keywords
        ):
            found.append(protocol_id)
    return found


def is_unsupported_ingestion(message: str) -> bool:
    normalized = normalizar_texto(message)
    mentions_product = any(term in normalized for term in UNSUPPORTED_INGESTION_TERMS)
    mentions_ingestion = any(action in normalized for action in INGESTION_ACTIONS)
    return mentions_product and mentions_ingestion


def route_message(
    message: str, history: list[dict] | None = None
) -> tuple[str, str | None, list[str]]:
    """Classifica apenas os temas explicitamente reconhecidos na mensagem."""
    normalized = normalizar_texto(message).strip()
    if is_unsupported_ingestion(normalized):
        return "unsupported", None, []

    last_user_message = next(
        (
            turn["content"]
            for turn in reversed(history or [])
            if turn.get("role") == "user" and isinstance(turn.get("content"), str)
        ),
        "",
    )
    words = re.findall(r"[a-z0-9]+", normalized)
    query = message
    if last_user_message and len(words) <= 6 and normalized.startswith(FOLLOWUP_PREFIXES):
        query = f"{last_user_message} {message}"

    topics = detect_protocols(query)
    normalized_query = normalizar_texto(query)
    has_allergy_context = bool(
        re.search(
            r"\b(?:alerg\w*|anafilax\w*|urticaria|inchaco|inchou|placas vermelhas)\b",
            normalized_query,
        )
    )
    if has_allergy_context and "animais-peconhentos" in topics:
        return "ambiguous", None, ["animais-peconhentos"]
    if len(topics) == 1:
        return "protocol", topics[0], topics
    if topics:
        return "ambiguous", None, topics
    return "unknown", None, []


def protocol_hit(protocol: dict) -> dict:
    references = protocol.get("references", [])
    source_labels = [
        reference["label"]
        for reference in references
        if isinstance(reference, dict) and isinstance(reference.get("label"), str)
    ]
    steps = protocol.get("steps", [])
    step_text = "\n".join(f"{index}. {step}" for index, step in enumerate(steps, 1))
    text = (
        f"{protocol.get('summary', '')}\n\n"
        f"O que fazer:\n{step_text}\n\n"
        f"O que evitar: {protocol.get('avoid', '')}\n\n"
        f"Referências e localizadores: {protocol.get('source_reference', '')}\n"
        "Status: revisão profissional pendente."
    )
    return {
        "chunk_id": f"protocol-{protocol['id']}",
        "doc_id": f"protocol-{protocol['id']}",
        "titulo": protocol.get("title", protocol["id"]),
        "fonte": " | ".join(source_labels),
        "prioridade": 1,
        "contexto": "geral_urbano_domestico",
        "score": 100.0,
        "texto": text,
    }


def sanitize_followup_reply(reply: str) -> str:
    """Garante o aviso inicial e remove uma apresentação repetida da assistente."""
    body = reply.strip()
    body = re.sub(
        r"^(?:(?:ol[aá]|oi)[!,.\s]+)?(?:(?:eu\s+)?sou\s+(?:a\s+)?|aqui\s+[ée]\s+)"
        r"[*_`]*guia[*_`]*[^.!?\n]*(?:[.!?]\s*|\n+|$)",
        "",
        body,
        count=1,
        flags=re.IGNORECASE,
    )
    body = re.sub(
        r"^(?:Em situação real com risco grave, ligue imediatamente para o SAMU 192 "
        r"ou para os Bombeiros 193\.|Em uma situação real[^\n]*(?:SAMU|192)"
        r"[^\n]*(?:Bombeiros|193)\.?|Se houver risco grave[^\n]*(?:SAMU|192)"
        r"[^\n]*(?:Bombeiros|193)\.?)\s*",
        "",
        body,
        count=1,
        flags=re.IGNORECASE,
    ).strip()
    return f"{FOLLOWUP_WARNING}\n\n{body}" if body else FOLLOWUP_WARNING


def out_of_scope_reply() -> str:
    themes = ", ".join(protocol["title"] for protocol in load_protocols().values())
    return sanitize_followup_reply(
        "Não encontrei um tema correspondente com segurança na base educativa atual. "
        f"Os temas disponíveis são: {themes}."
    )


def unsupported_ingestion_reply() -> str:
    return sanitize_followup_reply(
        "A base educativa atual não inclui um protocolo para ingestão de produtos de "
        "limpeza. Não ofereça leite nem provoque vômito. Procure orientação profissional "
        "imediatamente ou consulte o "
        f"[diretório oficial do CIATox por estado]({CIATOX_URL})."
    )


def clarification_reply(topics: list[str]) -> str:
    if topics == ["animais-peconhentos"]:
        return sanitize_followup_reply(
            "Você mencionou uma picada/ferroada e também uma possível reação alérgica. "
            "Pode dizer se houve contato com um animal e quais sinais observou? Não tente "
            "identificar a espécie."
        )
    available = load_protocols()
    titles = [available[topic]["title"] for topic in topics if topic in available]
    return sanitize_followup_reply(
        "Sua mensagem pode envolver mais de um tema"
        f" ({', '.join(titles)}). Qual deles você quer consultar?"
    )


def build_system_prompt() -> str:
    return (
        "Você é a guIA, assistente educativa do GuIA Vital, em português brasileiro.\n"
        f"Como o chat já exibiu uma saudação fixa de apresentação, não cumprimente nem "
        f"se apresente novamente. Toda resposta deve começar exatamente com: "
        f"`{FOLLOWUP_WARNING}`. Após esse aviso, vá diretamente à resposta, sem introdução "
        "ou repetição de avisos de emergência.\n"
        "Baseie a resposta exclusivamente no protocolo JSON versionado fornecido no contexto. "
        "Não misture temas e não invente condutas fora desse conteúdo.\n"
        "Nunca faça diagnóstico, prescreva medicamentos ou prometa substituir atendimento "
        "profissional. O aviso inicial já orienta sobre SAMU/Bombeiros; não repita essa "
        "instrução no corpo da resposta.\n"
        "Para animais peçonhentos, use somente cuidados iniciais educativos; não recomende "
        "soro/antiveneno, doses, medicamentos, identificação de espécie por foto, torniquete, "
        "cortes, sucção ou substâncias caseiras. Fotografia só pode ser considerada se for "
        "segura e não atrasar o atendimento. Encaminhe ao diretório oficial do CIATox por "
        f"estado: {CIATOX_URL}.\n"
        "Cite a fonte e o ano com clareza no bloco Base. Para animais peçonhentos, cite "
        "Butantan (2017) e Ministério da Saúde (2024); nos protocolos originais, cite "
        "SAMU-192 SP (2022) quando essa referência constar no contexto.\n"
        "Em dúvidas de quiz, explique a alternativa sem contrariar o protocolo recuperado. "
        "Finalize com `Base: Nome da fonte (ano)`.\n\n"
        "TRANSPARÊNCIA DA guIA:\n"
        "- Não faça chamadas telefônicas automaticamente; oriente a pessoa a ligar para o 192/193 quando necessário.\n"
        "- O conteúdo é educativo e não substitui atendimento médico profissional; informe isso de forma breve após responder, sem repetir o aviso inicial de risco.\n"
    )


def retrieve_with_context(
    message: str,
    history: list[dict],
    protocol_id: str | None,
    top_k: int = 4,
) -> list[dict]:
    """Seleciona o protocolo explícito e prepara o trecho versionado para grounding."""
    del protocol_id, top_k
    kind, selected_id, _ = route_message(message, history)
    if kind != "protocol" or selected_id is None:
        return []
    protocol = load_protocols().get(selected_id)
    return [protocol_hit(protocol)] if protocol else []


def build_protocol_user_prompt(message: str, hits: list[dict]) -> str:
    partes = [
        f'### [PRIORIDADE {h["prioridade"]} | {h["fonte"]} | Tema: {h["titulo"]}]\n{h["texto"]}'
        for h in hits
    ]
    bloco_contexto = "\n\n---\n\n".join(partes)
    return (
        f"BASE DE CONHECIMENTO RECUPERADA:\n\n{bloco_contexto}\n\n"
        f"---\n\nPERGUNTA DO USUÁRIO:\n{message}"
    )


def format_sources(hits: list[dict]) -> list[dict]:
    return [
        {
            "chunk_id": h["chunk_id"],
            "titulo": h["titulo"],
            "fonte": h["fonte"],
            "prioridade": h["prioridade"],
            "contexto": h["contexto"],
            "score": h["score"],
        }
        for h in hits
    ]


def local_fallback(hits: list[dict]) -> str:
    if not hits:
        return out_of_scope_reply()

    hit = hits[0]
    texto = hit["texto"]
    if hit["doc_id"] == "protocol-animais-peconhentos":
        text_for_reply = (
            f"{texto}\n\nUma fotografia não permite garantir a identificação da espécie."
        )
    else:
        text_for_reply = texto
    return sanitize_followup_reply(
        f"**{hit['titulo']}**\n{text_for_reply}\n\n"
        f"Base: {hit['fonte']}\n"
        "*(Revisão profissional pendente; não substitui atendimento profissional.)*"
    )


def extract_text(payload: dict) -> str:
    content = (((payload.get("choices") or [{}])[0]).get("message") or {}).get("content")
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        return " ".join(part.get("text", "") for part in content if isinstance(part, dict)).strip()
    return ""


def ask_model(message: str, history: list[dict], hits: list[dict]) -> str:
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

    messages = [{"role": "system", "content": build_system_prompt()}]
    messages.extend(
        {"role": turn["role"], "content": turn["content"][:1200]}
        for turn in history[-6:]
    )
    messages.append({"role": "user", "content": build_protocol_user_prompt(message, hits)})

    request_payload: dict = {
        "model": model,
        "messages": messages,
        "temperature": 0.15,
        "max_completion_tokens": 2500,
    }
    if is_gemini:
        request_payload["reasoning_effort"] = "low"
    else:
        request_payload["reasoning"] = {"effort": "low"}

    body = json.dumps(request_payload).encode("utf-8")
    request = Request(
        endpoint,
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=45) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")[:300]
        raise RuntimeError(f"API retornou HTTP {error.code}: {detail}") from error
    except (URLError, TimeoutError) as error:
        raise RuntimeError("O serviço da guIA não respondeu.") from error

    choice = (payload.get("choices") or [{}])[0]
    finish_reason = choice.get("finish_reason")
    if finish_reason and finish_reason != "stop":
        print(
            f"[assistant] aviso: finish_reason={finish_reason} usage={payload.get('usage')}",
            flush=True,
        )

    reply = extract_text(payload)
    if not reply:
        raise RuntimeError("A guIA não retornou uma resposta válida.")
    return sanitize_followup_reply(reply)


class AssistantHandler(BaseHTTPRequestHandler):
    server_version = "GuIA-Vital-Assistant/2.0"

    def _origin_allowed(self) -> bool:
        origin = self.headers.get("Origin")
        return origin is None or origin.rstrip("/") in ALLOWED_ORIGINS

    def _cors_headers(self) -> None:
        origin = self.headers.get("Origin")
        if origin and origin.rstrip("/") in ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin.rstrip("/"))
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Max-Age", "600")

    def _send(self, status: int, payload: dict) -> None:
        reply = payload.get("reply")
        if isinstance(reply, str):
            payload = {**payload, "reply": sanitize_followup_reply(reply)}
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self._cors_headers()
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        if not self._origin_allowed():
            self._send(403, {"error": "Origem não permitida."})
            return
        path = self.path.rstrip("/") or "/"
        if path not in {"/", "/health"}:
            self._send(404, {"error": "Rota não encontrada."})
            return
        if path == "/health":
            self._send(
                200,
                {"status": "ok", "service": "guiavital-assistant"},
            )
        else:
            self._send(200, {"status": "ok"})

    def do_OPTIONS(self) -> None:
        if not self._origin_allowed():
            self._send(403, {"error": "Origem não permitida."})
            return
        self.send_response(204)
        self._cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self) -> None:
        if not self._origin_allowed():
            self._send(403, {"error": "Origem não permitida."})
            return
        if self.path.rstrip("/") != "/api/chat":
            self._send(404, {"error": "Rota não encontrada."})
            return
        try:
            try:
                length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                length = 0
            if length <= 0:
                self._send(400, {"error": "Corpo da requisição inválido."})
                return
            if length > MAX_BODY_LENGTH:
                self._send(413, {"error": "Corpo da requisição muito grande."})
                return
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            if not isinstance(body, dict):
                self._send(400, {"error": "JSON inválido."})
                return
            message = str(body.get("message", "")).strip()[:MAX_MESSAGE_LENGTH]
            if not message:
                self._send(400, {"error": "Digite uma pergunta para a guIA."})
                return

            protocol_id = body.get("protocolId") if isinstance(body.get("protocolId"), str) else None
            raw_history = body.get("history", [])
            if not isinstance(raw_history, list):
                self._send(400, {"error": "Histórico inválido."})
                return
            history = [
                turn
                for turn in raw_history[-6:]
                if isinstance(turn, dict)
                and turn.get("role") in {"user", "assistant"}
                and isinstance(turn.get("content"), str)
            ]

            route_kind, _, route_topics = route_message(message, history)
            if route_kind == "unsupported":
                self._send(
                    200,
                    {
                        "reply": unsupported_ingestion_reply(),
                        "mode": "guardrail",
                        "sources": [],
                    },
                )
                return
            if route_kind == "ambiguous":
                self._send(
                    200,
                    {
                        "reply": clarification_reply(route_topics),
                        "mode": "guardrail",
                        "sources": [],
                    },
                )
                return

            hits = retrieve_with_context(message, history, protocol_id, top_k=4)
            sources = format_sources(hits)

            if not hits:
                self._send(
                    200,
                    {"reply": out_of_scope_reply(), "mode": "guardrail", "sources": []},
                )
                return

            try:
                reply = ask_model(message, history, hits)
                self._send(200, {"reply": reply, "mode": "ai", "sources": sources})
            except RuntimeError as error:
                print(f"[assistant] usando fallback local: {error}", flush=True)
                self._send(200, {"reply": local_fallback(hits), "mode": "local", "sources": sources})
        except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
            self._send(400, {"error": "JSON inválido."})
        except Exception as error:
            print(f"[assistant] erro interno: {type(error).__name__}", flush=True)
            self._send(500, {"error": "Não foi possível consultar a guIA."})

    def log_message(self, format: str, *args: object) -> None:
        print(f"[assistant] {format % args}", flush=True)


def main() -> None:
    global ALLOWED_ORIGINS
    load_env_file()
    configured_origins = os.getenv("ALLOWED_ORIGINS", "").strip()
    ALLOWED_ORIGINS = (
        {
            origin.strip().rstrip("/")
            for origin in configured_origins.split(",")
            if origin.strip().rstrip("/")
        }
        if configured_origins
        else set(DEFAULT_LOCAL_ORIGINS)
    )
    port_env = os.getenv("PORT") or os.getenv("GUIAVITAL_ASSISTANT_PORT")
    try:
        port = int(port_env) if port_env else 8001
    except ValueError as error:
        raise SystemExit("PORT deve ser um inteiro positivo.") from error
    if port <= 0:
        raise SystemExit("PORT deve ser um inteiro positivo.")
    host = (
        os.getenv("HOST")
        or os.getenv("GUIAVITAL_ASSISTANT_HOST")
        or ("0.0.0.0" if port_env else "127.0.0.1")
    )
    protocols = load_protocols()
    print(f"[assistant] Base por contexto carregada: {len(protocols)} protocolos.", flush=True)
    print(
        "[assistant] "
        f"host={host} port={port} "
        f"allowed_origins_configured={bool(configured_origins)} "
        f"api_key_present={bool(os.getenv('GEMINI_API_KEY'))}",
        flush=True,
    )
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