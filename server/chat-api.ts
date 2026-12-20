declare const process: { env: Record<string, string | undefined> };

type IncomingRequest = AsyncIterable<Uint8Array | string> & { method?: string };
type ServerResponse = {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
};

const MAX_BODY_LENGTH = 12000;
const ASSISTANT_URL = process.env.GUIAVITAL_ASSISTANT_URL || "http://127.0.0.1:8001/api/chat";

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
    if (raw.length > MAX_BODY_LENGTH) throw new Error("Corpo da requisição muito grande.");
  }
  return raw;
}

export async function handleChatRequest(request: IncomingRequest, response: ServerResponse) {
  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Método não permitido." });
    return;
  }

  try {
    const rawBody = await readBody(request);
    const upstream = await fetch(ASSISTANT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: rawBody,
    });
    const body = await upstream.text();
    response.statusCode = upstream.status;
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.setHeader("Cache-Control", "no-store");
    response.end(body);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível iniciar o serviço Python da guIA.";
    sendJson(response, 502, {
      error: `O assistente Python não está disponível. Execute npm run dev para iniciar Vite e guIA juntos. Detalhe: ${message}`,
    });
  }
}
