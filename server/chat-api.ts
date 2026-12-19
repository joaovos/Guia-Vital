import { protocols } from "../src/data/protocols.ts";

declare const process: { env: Record<string, string | undefined> };

type ChatTurn = { role: "user" | "assistant"; content: string };

type IncomingRequest = AsyncIterable<Uint8Array | string> & { method?: string };
type ServerResponse = {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
};

const MODEL = "gpt-6-luna";
const MAX_MESSAGE_LENGTH = 1200;

function sendJson(response: ServerResponse, status: number, payload: unknown) {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(payload));
}

async function readBody(request: IncomingRequest) {
  let raw = "";
  for await (const chunk of request) {
    raw += typeof chunk === "string" ? chunk : new TextDecoder().decode(chunk);
    if (raw.length > 12000) throw new Error("Corpo da requisição muito grande.");
  }
  return JSON.parse(raw) as { message?: string; protocolId?: string; history?: ChatTurn[] };
}

function protocolContext() {
  return protocols.map((protocol) => [
    `PROTOCOLO: ${protocol.title}`,
    `RESUMO: ${protocol.summary}`,
    `PASSOS: ${protocol.steps.map((step, index) => `${index + 1}. ${step}`).join(" ")}`,
    `EVITAR: ${protocol.avoid}`,
    `BASE: ${protocol.sourceReference}`,
  ].join("\n")).join("\n\n");
}

function localFallback(message: string, protocolId?: string) {
  const normalized = message.toLowerCase();
  const protocol = protocols.find((item) => normalized.includes(item.title.toLowerCase()))
    || protocols.find((item) => item.id === protocolId);

  if (!protocol) {
    return "Posso ajudar somente com engasgo, queimadura, sangramento, convulsão ou desmaio. Em uma emergência real, ligue para o SAMU pelo 192.";
  }

  if (normalized.includes("passo") || normalized.includes("fazer") || normalized.includes("agir")) {
    return `Encontrei o protocolo de ${protocol.title}. ${protocol.steps.map((step, index) => `${index + 1}. ${step}`).join(" ")}\n\nEsta é uma resposta local baseada no protocolo demonstrativo. Em uma emergência real, acione o SAMU 192.`;
  }

  return `Posso explicar o protocolo de ${protocol.title}. ${protocol.summary} Para uma explicação detalhada, consulte os passos exibidos na tela. Esta é uma resposta local baseada no conteúdo versionado e não substitui atendimento profissional.`;
}

function systemPrompt() {
  return [
    "Você é a guIA, assistente educativa do GuIA Vital, em português brasileiro.",
    "Sua função é explicar somente os cinco protocolos fornecidos no contexto: engasgo, queimadura, sangramento, convulsão e desmaio.",
    "Use exclusivamente o contexto versionado. Não invente condutas, não complemente com conhecimento externo e não transforme uma inferência em protocolo.",
    "Nunca faça diagnóstico, prescrição, indicação de medicamentos, doses ou avaliação de gravidade como se fosse profissional.",
    "Se a pergunta estiver fora dos cinco temas, responda que o escopo é limitado a esses protocolos.",
    "Se a pessoa descrever uma emergência atual, comece orientando a ligar para o SAMU 192 e seguir as instruções do atendente. Não faça chamadas automaticamente.",
    "Responda de forma curta, calma e clara. Use passos numerados quando explicar uma sequência.",
    "Quando usar um protocolo, finalize com uma linha curta no formato: Base: [referência correspondente].",
    "Deixe claro que o GuIA Vital é educativo e que o conteúdo ainda depende de revisão profissional.",
    "\nCONTEXTO VERSIONADO:\n" + protocolContext(),
  ].join("\n");
}

function extractText(payload: { choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }> }) {
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) return content.map((part) => part.text || "").join(" ").trim();
  return "";
}

export async function handleChatRequest(request: IncomingRequest, response: ServerResponse) {
  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Método não permitido." });
    return;
  }

  try {
    const body = await readBody(request);
    const message = typeof body.message === "string" ? body.message.trim().slice(0, MAX_MESSAGE_LENGTH) : "";
    if (!message) {
      sendJson(response, 400, { error: "Digite uma pergunta para a guIA." });
      return;
    }

    const apiUrl = process.env.BUILT_IN_FORGE_API_URL;
    const apiKey = process.env.BUILT_IN_FORGE_API_KEY;
    if (!apiUrl || !apiKey) {
      sendJson(response, 200, { reply: localFallback(message, body.protocolId), mode: "local" });
      return;
    }

    const endpoint = apiUrl.endsWith("/v1") ? `${apiUrl}/chat/completions` : `${apiUrl}/v1/chat/completions`;
    const history = Array.isArray(body.history)
      ? body.history.filter((turn) => (turn?.role === "user" || turn?.role === "assistant") && typeof turn.content === "string").slice(-6)
      : [];
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt() },
          ...history.map((turn) => ({ role: turn.role, content: turn.content.slice(0, 1200) })),
          { role: "user", content: message },
        ],
        max_completion_tokens: 650,
        reasoning: { effort: "low" },
      }),
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      throw new Error(payload?.error?.message || "O serviço da guIA não respondeu.");
    }

    const reply = extractText(payload);
    if (!reply) throw new Error("A guIA não retornou uma resposta válida.");
    sendJson(response, 200, { reply, mode: "ai" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível consultar a guIA.";
    sendJson(response, 500, { error: message });
  }
}
