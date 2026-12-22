#!/usr/bin/env python3
"""Serviço local da guIA Vital.

Expõe POST /api/chat e mantém as credenciais no servidor. A resposta usa
somente a base documental revisada em knowledge_base/reviewed/ via RAG local.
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
    from rag_engine import FirstAidRetriever, SYSTEM_PROMPT, normalizar_texto
except ImportError:
    from server.rag_engine import FirstAidRetriever, SYSTEM_PROMPT, normalizar_texto

ROOT = Path(__file__).resolve().parents[1]
MAX_MESSAGE_LENGTH = 4000
MAX_BODY_LENGTH = 32000
ALLOWED_ORIGIN = os.getenv("ALLOWED_ORIGIN", "*")

_RETRIEVER: FirstAidRetriever | None = None

FOLLOWUP_PREFIXES = (
    "e se", "posso", "devo", "quanto", "quantos", "como", "mas",
    "nao", "qual", "quais", "onde", "isso", "ele", "ela", "crianca", "bebe",
)

OUT_OF_SCOPE_REPLY = (
    "Não encontrei um protocolo específico na base revisada do GuIA Vital para essa dúvida. "
    "Se houver uma emergência acontecendo agora, ligue imediatamente para o **SAMU 192** "
    "ou **Corpo de Bombeiros 193** e siga as instruções do atendente.\n\n"
    "Atualmente posso orientar sobre emergências cotidianas e escolares cobertas pelos "
    "manuais do SAMU 192 e MEC/UNIFAP (como engasgo, parada cardíaca/RCP, desmaio, "
    "convulsão, queimaduras, sangramento, AVC, dor no peito, alergia/picadas, "
    "crise de asma, afogamento, choque elétrico, fraturas e animais peçonhentos)."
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


def get_retriever() -> FirstAidRetriever:
    global _RETRIEVER
    if _RETRIEVER is None:
        _RETRIEVER = FirstAidRetriever()
    return _RETRIEVER


def build_system_prompt() -> str:
    return (
        f"{SYSTEM_PROMPT}\n\n"
        "IDENTIDADE E TRANSPARÊNCIA DA guIA:\n"
        "- Apresente-se sempre como a guIA (assistente educativa do GuIA Vital) em português brasileiro.\n"
        "- Não faça chamadas telefônicas automaticamente; oriente a pessoa a ligar para o 192/193 quando necessário.\n"
        "- Lembre brevemente que o conteúdo é educativo e não substitui atendimento médico profissional.\n"
        "- Finalize com uma linha curta no formato `Base: Nome da fonte` (sem colchetes). Omita a linha `Base:` se a pergunta estiver fora do escopo.\n\n"
        "REGRAS DE DIFERENCIAÇÃO DE SITUAÇÕES E QUIZ:\n"
        "1. Sempre identifique primeiro a intenção da mensagem:\n"
        "   - [Situação: Emergência agora] -> resposta direta, passos numerados curtos, o que evitar e quando ligar para 192/193.\n"
        "   - [Situação: Estudo / prevenção] -> explicação didática diferenciando quadros leves e graves.\n"
        "   - [Dica de Quiz] -> dê apenas uma dica educativa para estimular o raciocínio com base no protocolo recuperado; NÃO revele a letra nem copie a alternativa correta.\n"
        "   - [Dúvida do Quiz] ou [Revisão de Erros do Quiz] -> use o gabarito e as alternativas informadas na mensagem sem contrariar o protocolo. Explique com calma por que a alternativa marcada está errada (ou certa) e por que o gabarito é o correto.\n"
        "   - [Resultado do Quiz] -> quando o usuário acertar todas as questões, faça uma revisão objetiva dos pontos-chave do tema diferenciando situações leves e graves.\n"
        "2. Nunca misture condutas de públicos ou gravidades diferentes:\n"
        "   - Diferencie explicitamente Adulto, Criança e Bebê (< 1 ano), e gestante quando aplicável (ex.: engasgo e RCP).\n"
        "   - Diferencie Ambiente Casa vs. Escola quando o contexto for informado.\n"
        "   - Se a pergunta for ambígua (ex.: 'o que fazer em engasgo?' ou 'queimadura') e não informar idade, gravidade ou se há respiração, peça rapidamente 1 confirmação antes ou organize a resposta em blocos separados (ex.: Adulto/Criança vs. Bebê; Leve vs. Grave).\n"
    )


def retrieve_with_context(
    message: str,
    history: list[dict],
    protocol_id: str | None,
    top_k: int = 4,
) -> list[dict]:
    """Recupera trechos da base considerando continuações curtas no histórico."""
    retriever = get_retriever()
    norm_msg = normalizar_texto(message).strip()
    words = re.findall(r"[a-z0-9]+", norm_msg)

    last_user_msg = next(
        (turn["content"] for turn in reversed(history) if turn.get("role") == "user"),
        "",
    )

    is_short_followup = (
        bool(last_user_msg)
        and len(words) <= 6
        and norm_msg.startswith(FOLLOWUP_PREFIXES)
    )

    if is_short_followup:
        hits = retriever.buscar(f"{last_user_msg} {message}", top_k=5, max_por_doc=3)
        if hits:
            return hits

    hits = retriever.buscar(message, top_k=top_k)
    if hits:
        return hits

    if last_user_msg:
        hits = retriever.buscar(f"{last_user_msg} {message}", top_k=top_k)
        if hits:
            return hits

    if protocol_id:
        return retriever.buscar(protocol_id.replace("-", " ").replace("_", " "), top_k=top_k)

    return []


def build_rag_user_prompt(message: str, hits: list[dict]) -> str:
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
        return OUT_OF_SCOPE_REPLY

    principais = hits[:2]
    trechos = []
    fontes_unicas: list[str] = []
    for h in principais:
        texto_limpo = re.sub(r"^\[.*?\]\s*", "", h["texto"]).strip()
        trechos.append(f"**{h['titulo']}**\n{texto_limpo}")
        if h["fonte"] not in fontes_unicas:
            fontes_unicas.append(h["fonte"])

    corpo = "\n\n---\n\n".join(trechos)
    return (
        "Se isso está acontecendo agora, ligue imediatamente para o **SAMU 192** "
        "(ou **Bombeiros 193**) e siga as instruções do atendente.\n\n"
        f"{corpo}\n\n"
        f"Base: {' | '.join(fontes_unicas)}\n"
        "*(Resposta local baseada diretamente nos documentos revisados do GuIA Vital; não substitui atendimento profissional.)*"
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
    messages.append({"role": "user", "content": build_rag_user_prompt(message, hits)})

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
    return reply


class AssistantHandler(BaseHTTPRequestHandler):
    server_version = "GuIA-Vital-Assistant/2.0"

    def _send(self, status: int, payload: dict) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        if self.path not in {"/", "/health"}:
            self._send(404, {"error": "Rota não encontrada."})
            return
        self._send(200, {"status": "ok"})

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", "0")
        self.end_headers()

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
                turn
                for turn in body.get("history", [])[-6:]
                if isinstance(turn, dict)
                and turn.get("role") in {"user", "assistant"}
                and isinstance(turn.get("content"), str)
            ]

            hits = retrieve_with_context(message, history, protocol_id, top_k=4)
            sources = format_sources(hits)

            # Sem trechos relevantes na base: não deixa o LLM improvisar conduta clínica
            if not hits:
                self._send(200, {"reply": OUT_OF_SCOPE_REPLY, "mode": "guardrail", "sources": []})
                return

            try:
                reply = ask_model(message, history, hits)
                self._send(200, {"reply": reply, "mode": "ai", "sources": sources})
            except RuntimeError as error:
                print(f"[assistant] usando fallback local: {error}", flush=True)
                self._send(200, {"reply": local_fallback(hits), "mode": "local", "sources": sources})
        except (ValueError, json.JSONDecodeError) as error:
            self._send(400, {"error": str(error)})
        except Exception as error:
            print(f"[assistant] erro interno: {error}", flush=True)
            self._send(500, {"error": "Não foi possível consultar a guIA."})

    def log_message(self, format: str, *args: object) -> None:
        print(f"[assistant] {format % args}", flush=True)


def main() -> None:
    global ALLOWED_ORIGIN
    load_env_file()
    ALLOWED_ORIGIN = os.getenv("ALLOWED_ORIGIN", "*")
    host = os.getenv("GUIAVITAL_ASSISTANT_HOST", "0.0.0.0")
    port = int(os.getenv("PORT") or os.getenv("GUIAVITAL_ASSISTANT_PORT", "8001"))
    retriever = get_retriever()
    print(f"[assistant] Base RAG carregada: {len(retriever.chunks)} chunks.", flush=True)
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