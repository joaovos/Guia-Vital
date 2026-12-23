import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { resolveAssistantEndpoint } from "../utils/assistantEndpoint";

export type ChatSource = {
  chunk_id: string;
  titulo: string;
  fonte: string;
  prioridade: number;
  contexto: string;
  score: number;
};

export type ChatMode = "ai" | "local" | "guardrail" | "error";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: ChatMode;
  sources?: ChatSource[];
  isWelcome?: boolean;
};

type GroupedSource = {
  key: string;
  fonte: string;
  titulo: string;
  prioridade: number;
  contexto: string;
  count: number;
};

type TrustedContact = {
  name: string;
  firstName: string;
  phoneDigits: string;
  formattedPhone: string;
};

export type PendingPrompt = {
  id: number;
  text: string;
};

export type GuiaChatProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  protocolId: string;
  pendingPrompt: PendingPrompt | null;
  onPromptConsumed: () => void;
};

// Tipagem mínima local da Web Speech API (evita erro no tsc -b sem pacotes extras)
type SpeechRecognitionAlternativeLike = { transcript: string };
type SpeechRecognitionResultLike = {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
};
type SpeechRecognitionResultListLike = {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
};
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
};
type SpeechRecognitionErrorEventLike = {
  error: string;
};
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const CHAT_STORAGE_KEY = "guiavital-chat-messages";
const TRUSTED_CONTACT_KEY = "guiavital-contact";
const CONTACT_UPDATED_EVENT = "guiavital-contact-updated";
const MAX_STORED_MESSAGES = 30;
const MAX_INPUT_LENGTH = 4000;
const ASSISTANT_ENDPOINT = resolveAssistantEndpoint(
  import.meta.env.VITE_GUIAVITAL_ASSISTANT_URL,
);
const REQUEST_TIMEOUT_MS = 70_000;
const SLOW_LOADING_MS = 5_500;
const FOLLOWUP_WARNING =
  "Em situação real com risco grave, ligue imediatamente para o SAMU 192 ou para os Bombeiros 193.";

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  isWelcome: true,
  content:
    "Olá! Sou a **guIA**, assistente educativa do GuIA Vital. Descreva a situação (ex.: engasgo em bebê, queimadura na escola ou crise de asma) e eu respondo com base nos manuais revisados do **SAMU 192** e **MEC/UNIFAP**.",
};

const QUICK_PROMPTS = [
  "Engasgo em bebê menor de 1 ano",
  "Uma criança se queimou com água quente na escola",
  "Um adulto desmaiou e não respira",
  "Picada de abelha: tiro o ferrão com pinça?",
  "Um aluno está com crise de asma na sala",
];

type ChatIconName =
  | "arrow"
  | "book"
  | "check"
  | "chevronDown"
  | "close"
  | "copy"
  | "expand"
  | "headset"
  | "mic"
  | "phone"
  | "restore"
  | "shield"
  | "stop"
  | "trash"
  | "user"
  | "volume"
  | "whatsapp";

function ChatIcon({ name, size = 16 }: { name: ChatIconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const paths: Record<ChatIconName, ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h13" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
        <path d="M4 5.5v16" />
        <path d="M8 7h8" />
        <path d="M8 11h6" />
      </>
    ),
    check: <path d="m5 12.5 4.2 4.2L19 7" />,
    chevronDown: <path d="m6 9 6 6 6-6" />,
    close: (
      <>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </>
    ),
    copy: (
      <>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </>
    ),
    expand: (
      <>
        <path d="M15 3h6v6" />
        <path d="M9 21H3v-6" />
        <path d="M21 3l-7 7" />
        <path d="M3 21l7-7" />
      </>
    ),
    headset: (
      <>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <path d="M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 1 1 1z" />
        <path d="M17 19c-.8 1.2-2.1 2-3.5 2H12" />
      </>
    ),
    mic: (
      <>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0" />
        <path d="M12 18v3" />
        <path d="M8 21h8" />
      </>
    ),
    phone: (
      <path d="M6.5 4h3l1.5 4-2 1.5a13 13 0 0 0 5.5 5.5l1.5-2 4 1.5v3c0 1-1 2-3 2C10.4 19.5 4.5 13.6 4.5 7c0-2 1-3 2-3Z" />
    ),
    restore: (
      <>
        <path d="M4 14h6v6" />
        <path d="M20 10h-6V4" />
        <path d="M14 10l7-7" />
        <path d="M3 21l7-7" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 4.5 6v5.5c0 4.4 3 7.8 7.5 9.5 4.5-1.7 7.5-5.1 7.5-9.5V6z" />
        <path d="M12 8v5" />
        <path d="M12 16.5h.01" />
      </>
    ),
    stop: (
      <rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" stroke="none" />
    ),
    trash: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="3" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </>
    ),
    volume: (
      <>
        <path d="M4 10v4h3l4 3V7l-4 3z" />
        <path d="M15 9.5a4 4 0 0 1 0 5M17.5 7a7.5 7.5 0 0 1 0 10" />
      </>
    ),
    whatsapp: (
      <>
        <path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L4 20l1.1-3.3A8.5 8.5 0 1 1 20 11.5Z" />
        <path d="M9.5 8.8c.2-.3.5-.3.7-.3h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c.6 1 1.4 1.8 2.4 2.4l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .2 0 .5-.3.7-.4.3-1 .6-1.7.5-1.1-.1-2.5-.9-3.9-2.3s-2.2-2.8-2.3-3.9c-.1-.7.2-1.3.5-1.7Z" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function loadSavedMessages(): ChatMessage[] {
  if (typeof window === "undefined") return [WELCOME_MESSAGE];
  try {
    const raw = window.sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [WELCOME_MESSAGE];
    const valid = parsed.filter(
      (item): item is ChatMessage =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string",
    );
    return valid.length > 0 ? valid : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

function loadTrustedContact(): TrustedContact | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(TRUSTED_CONTACT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { name?: unknown; phone?: unknown };
    const phoneStr = typeof parsed.phone === "string" ? parsed.phone : "";
    const digits = phoneStr.replace(/\D/g, "");
    if (digits.length !== 10 && digits.length !== 11) return null;
    const rawName = typeof parsed.name === "string" ? parsed.name.trim() : "";
    const name = rawName || "Contato de confiança";
    const firstName = rawName ? rawName.split(/\s+/)[0].slice(0, 14) : "Contato";
    return {
      name,
      firstName,
      phoneDigits: digits,
      formattedPhone: phoneStr,
    };
  } catch {
    return null;
  }
}

function groupSources(sources: ChatSource[] = []): GroupedSource[] {
  const map = new Map<string, GroupedSource>();
  for (const item of sources) {
    const key = `${item.prioridade}::${item.fonte}::${item.titulo}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, {
        key,
        fonte: item.fonte,
        titulo: item.titulo,
        prioridade: item.prioridade,
        contexto: item.contexto,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.prioridade - b.prioridade);
}

function getFollowUpChips(message: ChatMessage, allMessages: ChatMessage[]): string[] {
  if (message.mode === "guardrail") {
    return [
      "Engasgo em bebê menor de 1 ano",
      "Uma criança se queimou na escola",
      "Um adulto desmaiou e não respira",
    ];
  }

  const sourceHint = (message.sources ?? [])
    .map((s) => `${s.chunk_id} ${s.titulo}`)
    .join(" ");
  const hay = normalizeForMatch(sourceHint || message.content);
  const fullBody = normalizeForMatch(message.content);

  let candidates: string[];
  if (hay.includes("engasg")) {
    const isBaby =
      fullBody.includes("cinco golpes") ||
      fullBody.includes("5 golpes") ||
      fullBody.includes("menor de 1 ano") ||
      fullBody.includes("bebe");
    candidates = isBaby
      ? [
          "E se o bebê ficar desacordado?",
          "E se for criança maior de 1 ano?",
          "Posso tentar retirar o objeto às cegas?",
        ]
      : [
          "E se for um bebê?",
          "E se for criança maior de 1 ano?",
          "E se a pessoa ficar desacordada?",
        ];
  } else if (hay.includes("queimad")) {
    candidates = [
      "Posso passar pomada ou gelo?",
      "E se a queimadura formar bolhas?",
      "Quando ligar para o SAMU 192?",
    ];
  } else if (
    hay.includes("abelha") ||
    hay.includes("picad") ||
    hay.includes("alerg") ||
    hay.includes("ferrao")
  ) {
    candidates = [
      "Quais são os sinais de alergia grave?",
      "E se a picada for na boca ou garganta?",
      "E se acontecer na escola?",
    ];
  } else if (hay.includes("asma") || hay.includes("bombinha")) {
    candidates = [
      "E se não houver bombinha na escola?",
      "Quando ligar para o SAMU 192?",
      "O que NÃO fazer na crise de asma?",
    ];
  } else if (
    hay.includes("parada cardiaca") ||
    hay.includes("rcp") ||
    hay.includes("dea")
  ) {
    candidates = [
      "Como usar o desfibrilador (DEA)?",
      "E se eu cansar nas compressões?",
      "E se acontecer com uma criança?",
    ];
  } else if (hay.includes("afog")) {
    candidates = [
      "E se estiver respirando e vomitar?",
      "Como aquecer a vítima?",
      "O que fazer se não respirar?",
    ];
  } else if (hay.includes("convuls") || hay.includes("epilep")) {
    candidates = [
      "Posso segurar a língua ou dar água?",
      "Quando ligar para o SAMU 192?",
      "O que fazer após a crise passar?",
    ];
  } else if (hay.includes("desmai") || hay.includes("mal subito")) {
    candidates = [
      "E se a pessoa não respirar?",
      "O que NÃO fazer no desmaio?",
      "Quando acionar o SAMU 192?",
    ];
  } else if (hay.includes("avc") || hay.includes("derrame")) {
    candidates = [
      "Quais os principais sinais de AVC?",
      "Posso dar água ou remédio?",
      "Qual número devo ligar?",
    ];
  } else if (hay.includes("dor no peito") || hay.includes("infart")) {
    candidates = [
      "Posso dar água na dor no peito?",
      "Em que posição deixar a pessoa?",
      "O que NÃO fazer na suspeita de infarto?",
    ];
  } else if (hay.includes("choque eletric")) {
    candidates = [
      "Posso encostar na pessoa para puxar?",
      "E se a vítima não estiver respirando?",
      "Como agir com segurança na escola?",
    ];
  } else if (hay.includes("sangram") || hay.includes("hemorrag")) {
    candidates = [
      "E se o sangramento for no nariz?",
      "O que NÃO fazer em sangramentos?",
      "Quando acionar o SAMU 192?",
    ];
  } else if (hay.includes("fratur") || hay.includes("luxac") || hay.includes("entors")) {
    candidates = [
      "Posso tentar colocar o osso no lugar?",
      "E se o osso estiver exposto?",
      "Qual a diferença entre fratura e luxação?",
    ];
  } else if (
    hay.includes("peconhent") ||
    hay.includes("cobra") ||
    hay.includes("escorpiao") ||
    hay.includes("mordedura")
  ) {
    candidates = [
      "Posso fazer torniquete ou sugar o veneno?",
      "Como lavar o local da mordida?",
      "Quando ir para o pronto atendimento?",
    ];
  } else {
    candidates = [
      "O que NÃO devo fazer?",
      "Quando ligar para o SAMU 192?",
      "E se acontecer na escola?",
    ];
  }

  const alreadyAsked = new Set(
    allMessages
      .filter((m) => m.role === "user")
      .map((m) => normalizeForMatch(m.content)),
  );
  return candidates.filter((q) => !alreadyAsked.has(normalizeForMatch(q))).slice(0, 3);
}

function stripDuplicateBaseLine(content: string, hasSources: boolean): string {
  if (!hasSources) return content;
  return content
    .replace(/^\s*\*?\s*Base:\s*.+?\*?\s*$/gim, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`(.*?)`/g, "$1")
    .replace(/^---+$/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .trim();
}

function normalizeFollowupReply(content: string): string {
  const body = content
    .trim()
    .replace(
      /^(?:(?:ol[aá]|oi)[!,.\s]+)?(?:(?:eu\s+)?sou\s+(?:a\s+)?|aqui\s+[ée]\s+)[*_`]*guia[*_`]*[^.!?\n]*(?:[.!?]\s*|\n+|$)/i,
      "",
    )
    .replace(
      /^(?:Em situação real com risco grave, ligue imediatamente para o SAMU 192 ou para os Bombeiros 193\.|Em uma situação real[^\n]*(?:SAMU|192)[^\n]*(?:Bombeiros|193)\.?|Se houver risco grave[^\n]*(?:SAMU|192)[^\n]*(?:Bombeiros|193)\.?)\s*/i,
      "",
    )
    .trim();
  return body ? `${FOLLOWUP_WARNING}\n\n${body}` : FOLLOWUP_WARNING;
}

function formatTextForWhatsApp(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/^\s*#{1,6}\s+(.*)$/gm, "**$1**")
    .replace(/\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g, (_match, bold, italic) => {
      if (bold !== undefined) return `*${bold}*`;
      return `_${italic}_`;
    })
    .replace(/^---+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildWhatsAppUrl(message: ChatMessage): string {
  const hasSources = Boolean(message.sources && message.sources.length > 0);
  const body = formatTextForWhatsApp(
    stripDuplicateBaseLine(message.content, hasSources),
  );
  const uniqueSources = Array.from(
    new Set(groupSources(message.sources).map((s) => s.fonte)),
  );
  const sourceBlock =
    uniqueSources.length > 0 ? `\n\n*Fontes:* ${uniqueSources.join(" | ")}` : "";
  const fullText =
    `*GuIA Vital — Orientação educativa*\n\n` +
    `${body}` +
    `${sourceBlock}\n\n` +
    `Em emergência real, ligue *SAMU 192* ou *Bombeiros 193*.\n` +
    `_Conteúdo educativo, não substitui atendimento médico profissional._`;
  return `https://wa.me/?text=${encodeURIComponent(fullText)}`;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

type ListBlock = {
  type: "ol" | "ul";
  items: { text: string; subItems: string[] }[];
};

function MarkdownMessage({ content }: { content: string }) {
  const blocks = useMemo(() => {
    const lines = content.replace(/\r\n/g, "\n").split("\n");
    const output: ReactNode[] = [];
    let paragraph: string[] = [];
    let list: ListBlock | null = null;
    let blockKey = 0;

    const flushParagraph = () => {
      if (paragraph.length === 0) return;
      const text = paragraph.join(" ").trim();
      if (text) {
        output.push(<p key={`p-${blockKey}`}>{renderInline(text, `p-${blockKey}`)}</p>);
        blockKey += 1;
      }
      paragraph = [];
    };

    const flushList = () => {
      if (!list) return;
      const currentKey = blockKey;
      blockKey += 1;
      const itemsNode = list.items.map((item, idx) => (
        <li key={`li-${currentKey}-${idx}`}>
          {renderInline(item.text, `li-${currentKey}-${idx}`)}
          {item.subItems.length > 0 && (
            <ul>
              {item.subItems.map((sub, subIdx) => (
                <li key={`sub-${currentKey}-${idx}-${subIdx}`}>
                  {renderInline(sub, `sub-${currentKey}-${idx}-${subIdx}`)}
                </li>
              ))}
            </ul>
          )}
        </li>
      ));
      if (list.type === "ol") {
        output.push(<ol key={`ol-${currentKey}`}>{itemsNode}</ol>);
      } else {
        output.push(<ul key={`ul-${currentKey}`}>{itemsNode}</ul>);
      }
      list = null;
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        flushParagraph();
        flushList();
        continue;
      }

      if (/^---+$/.test(trimmed)) {
        flushParagraph();
        flushList();
        output.push(<hr key={`hr-${blockKey}`} />);
        blockKey += 1;
        continue;
      }

      const headingMatch = trimmed.match(/^#{1,6}\s+(.*)$/);
      if (headingMatch) {
        flushParagraph();
        flushList();
        output.push(
          <h4 key={`h-${blockKey}`}>{renderInline(headingMatch[1], `h-${blockKey}`)}</h4>,
        );
        blockKey += 1;
        continue;
      }

      const subBulletMatch = rawLine.match(/^\s{2,}[-*•]\s+(.*)$/);
      if (subBulletMatch && list && list.items.length > 0) {
        list.items[list.items.length - 1].subItems.push(subBulletMatch[1].trim());
        continue;
      }

      const orderedMatch = trimmed.match(/^\d+\.\s+(.*)$/);
      if (orderedMatch) {
        flushParagraph();
        if (!list || list.type !== "ol") {
          flushList();
          list = { type: "ol", items: [] };
        }
        list.items.push({ text: orderedMatch[1].trim(), subItems: [] });
        continue;
      }

      const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
      if (bulletMatch) {
        flushParagraph();
        if (!list || list.type !== "ul") {
          flushList();
          list = { type: "ul", items: [] };
        }
        list.items.push({ text: bulletMatch[1].trim(), subItems: [] });
        continue;
      }

      flushList();
      paragraph.push(trimmed);
    }

    flushParagraph();
    flushList();
    return output;
  }, [content]);

  return <div className="guia-md">{blocks}</div>;
}

function SourcesAccordion({
  sources,
  messageId,
}: {
  sources: ChatSource[];
  messageId: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const grouped = useMemo(() => groupSources(sources), [sources]);

  if (grouped.length === 0) return null;
  const panelId = `sources-panel-${messageId}`;

  return (
    <div className="guia-sources">
      <button
        type="button"
        className={`guia-sources-toggle ${expanded ? "open" : ""}`}
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <ChatIcon name="book" size={13} />
        <span>
          {expanded ? "Ocultar" : "Ver"} fontes consultadas ({grouped.length})
        </span>
        <span className="guia-sources-chevron">
          <ChatIcon name="chevronDown" size={14} />
        </span>
      </button>

      {expanded && (
        <ul className="guia-sources-list" id={panelId}>
          {grouped.map((item) => {
            const isPrimary = item.prioridade === 1;
            const isSchool = item.contexto === "escolar_infantil_e_complementar";
            return (
              <li className="guia-source-item" key={item.key}>
                <div className="guia-source-badges">
                  <span className={`guia-source-pill ${isPrimary ? "p1" : "p2"}`}>
                    {isPrimary ? "P1 · SAMU 192" : "P2 · MEC/UNIFAP"}
                  </span>
                  {isSchool && <span className="guia-source-tag">Ambiente escolar</span>}
                </div>
                <strong>{item.titulo}</strong>
                <small>
                  {item.fonte}
                  {item.count > 1 ? ` · ${item.count} trechos` : ""}
                </small>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function GuiaChat({
  open,
  onOpenChange,
  protocolId,
  pendingPrompt,
  onPromptConsumed,
}: GuiaChatProps) {
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSavedMessages());
  const [trustedContact, setTrustedContact] = useState<TrustedContact | null>(() =>
    loadTrustedContact(),
  );
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [slowLoading, setSlowLoading] = useState(false);

  const messagesRef = useRef<ChatMessage[]>(messages);
  const inputRef = useRef(input);
  const loadingRef = useRef(false);
  const lastPromptIdRef = useRef<number | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceBaseTextRef = useRef("");
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestTimerRef = useRef<number | null>(null);
  const slowLoadingTimerRef = useRef<number | null>(null);

  const micSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const speechSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  // Persistência da conversa na aba (sessionStorage)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const toStore = messages
        .filter((item) => item.mode !== "error")
        .slice(-MAX_STORED_MESSAGES);
      if (toStore.length <= 1) {
        window.sessionStorage.removeItem(CHAT_STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(toStore));
      }
    } catch {
      // Ignora erro de cota ou navegação restrita
    }
  }, [messages]);

  // Sincroniza contato de confiança salvo em guiavital-contact
  useEffect(() => {
    const syncContact = () => setTrustedContact(loadTrustedContact());
    syncContact();
    window.addEventListener("storage", syncContact);
    window.addEventListener(CONTACT_UPDATED_EVENT, syncContact);
    return () => {
      window.removeEventListener("storage", syncContact);
      window.removeEventListener(CONTACT_UPDATED_EVENT, syncContact);
    };
  }, [open]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const stopListening = useCallback((abort = false) => {
    const rec = recognitionRef.current;
    if (!rec) return;
    recognitionRef.current = null;
    setListening(false);
    try {
      if (abort) rec.abort();
      else rec.stop();
    } catch {
      // Ignora se já tiver sido finalizado
    }
  }, []);

  useEffect(() => {
    if (!open) stopListening(true);
  }, [open, stopListening]);

  useEffect(() => {
    return () => {
      stopSpeech();
      stopListening(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, [stopSpeech, stopListening]);

  useEffect(() => {
    if (!open || !expanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, expanded]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (expanded) {
        setExpanded(false);
      } else {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, expanded, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [open, expanded]);

  useEffect(() => {
    const el = threadRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (requestTimerRef.current !== null) {
        window.clearTimeout(requestTimerRef.current);
      }
      if (slowLoadingTimerRef.current !== null) {
        window.clearTimeout(slowLoadingTimerRef.current);
      }
    };
  }, []);

  const applyInputValue = useCallback((value: string) => {
    const clamped = value.slice(0, MAX_INPUT_LENGTH);
    inputRef.current = clamped;
    setInput(clamped);
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, []);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const message = rawText.trim();
      if (!message || loadingRef.current) return;

      stopListening(true);
      setVoiceError("");
      loadingRef.current = true;
      setLoading(true);
      setSlowLoading(false);
      applyInputValue("");

      const history = messagesRef.current
        .filter((item) => !item.isWelcome && item.mode !== "error")
        .slice(-6)
        .map((item) => ({
          role: item.role,
          content: item.content.slice(0, 4000),
        }));

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        content: message,
      };
      setMessages((current) => [...current, userMsg]);

      try {
        const controller = new AbortController();
        abortControllerRef.current = controller;
        requestTimerRef.current = window.setTimeout(
          () => controller.abort(),
          REQUEST_TIMEOUT_MS,
        );
        slowLoadingTimerRef.current = window.setTimeout(
          () => setSlowLoading(true),
          SLOW_LOADING_MS,
        );
        const response = await fetch(ASSISTANT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, protocolId, history }),
          signal: controller.signal,
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Não foi possível consultar a guIA agora.");
        }

        const rawMode = data.mode;
        const mode: ChatMode =
          rawMode === "ai" || rawMode === "local" || rawMode === "guardrail"
            ? rawMode
            : "ai";
        const sources = Array.isArray(data.sources) ? (data.sources as ChatSource[]) : [];

        const assistantMsg: ChatMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          content: normalizeFollowupReply(
            data.reply || "A guIA não retornou uma resposta válida.",
          ),
          mode,
          sources,
        };
        setMessages((current) => [...current, assistantMsg]);
      } catch (error) {
        const isAbort = error instanceof DOMException && error.name === "AbortError";
        const assistantMsg: ChatMessage = {
          id: `e-${Date.now()}`,
          role: "assistant",
          mode: "error",
          content: normalizeFollowupReply(
            isAbort
              ? "A conexão demorou mais do que o esperado. Tente novamente em instantes; o assistente pode estar iniciando."
              : "Não consegui conectar ao assistente agora. Tente novamente em alguns instantes.",
          ),
        };
        setMessages((current) => [...current, assistantMsg]);
      } finally {
        loadingRef.current = false;
        setLoading(false);
        setSlowLoading(false);
        if (requestTimerRef.current !== null) {
          window.clearTimeout(requestTimerRef.current);
          requestTimerRef.current = null;
        }
        if (slowLoadingTimerRef.current !== null) {
          window.clearTimeout(slowLoadingTimerRef.current);
          slowLoadingTimerRef.current = null;
        }
        abortControllerRef.current = null;
      }
    },
    [protocolId, stopListening, applyInputValue],
  );

  useEffect(() => {
    if (!pendingPrompt || pendingPrompt.id === lastPromptIdRef.current) return;
    lastPromptIdRef.current = pendingPrompt.id;
    void sendMessage(pendingPrompt.text);
    onPromptConsumed();
  }, [pendingPrompt, sendMessage, onPromptConsumed]);

  const toggleListening = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || loading) return;

    if (listening) {
      stopListening(false);
      return;
    }

    stopSpeech();
    setVoiceError("");
    voiceBaseTextRef.current = inputRef.current.trim();

    const recognition = new Ctor();
    recognition.lang = "pt-BR";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      if (recognitionRef.current === recognition) setListening(true);
    };

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      const parts: string[] = [];
      for (let i = 0; i < event.results.length; i += 1) {
        const transcript = event.results[i]?.[0]?.transcript;
        if (transcript) parts.push(transcript.trim());
      }
      const spoken = parts.join(" ").trim();
      const base = voiceBaseTextRef.current;
      const combined = base && spoken ? `${base} ${spoken}` : spoken || base;
      applyInputValue(combined);
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;
      const code = event.error;
      if (code === "aborted") return;
      if (code === "not-allowed" || code === "service-not-allowed") {
        setVoiceError("Permissão do microfone negada. Libere o acesso no navegador.");
      } else if (code === "no-speech") {
        setVoiceError("Nenhuma fala detectada. Tente falar mais perto do microfone.");
      } else if (code === "audio-capture") {
        setVoiceError("Nenhum microfone disponível neste dispositivo.");
      } else if (code === "network") {
        setVoiceError("Sem conexão para reconhecer voz agora.");
      } else {
        setVoiceError("Não foi possível captar sua voz agora.");
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setListening(false);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setVoiceError("Não foi possível iniciar o microfone.");
    }
  };

  const toggleSpeak = (message: ChatMessage) => {
    if (!speechSupported) return;
    if (speakingId === message.id) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const cleaned = stripMarkdownForSpeech(
      stripDuplicateBaseLine(message.content, Boolean(message.sources?.length)),
    );
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = "pt-BR";
    utterance.rate = 0.94;
    utterance.onstart = () => setSpeakingId(message.id);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    window.speechSynthesis.speak(utterance);
  };

  const copyMessage = async (message: ChatMessage) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    const cleaned = stripDuplicateBaseLine(
      message.content,
      Boolean(message.sources?.length),
    );
    try {
      await navigator.clipboard.writeText(cleaned);
      setCopiedId(message.id);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Sem ação se o navegador bloquear área de transferência
    }
  };

  const clearChat = () => {
    stopSpeech();
    stopListening(true);
    setVoiceError("");
    setMessages([WELCOME_MESSAGE]);
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(CHAT_STORAGE_KEY);
      } catch {
        // Ignora erro de sessão
      }
    }
    textareaRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const hasConversation = messages.length > 1;
  const lastMessage = messages[messages.length - 1];
  const followUpChips = useMemo(() => {
    if (
      loading ||
      !lastMessage ||
      lastMessage.role !== "assistant" ||
      lastMessage.isWelcome ||
      lastMessage.mode === "error"
    ) {
      return [];
    }
    return getFollowUpChips(lastMessage, messages);
  }, [loading, lastMessage, messages]);

  return (
    <>
      {!open && (
        <button
          type="button"
          className="guia-fab"
          onClick={() => onOpenChange(true)}
          aria-label="Abrir chat da assistente guIA"
        >
          <span className="guia-fab-badge">
            <ChatIcon name="headset" size={20} />
            <span className="guia-fab-dot" />
          </span>
          <span className="guia-fab-text">
            <strong>Perguntar à guIA</strong>
            <small>Protocolos + fontes</small>
          </span>
        </button>
      )}

      {open && (
        <>
          {expanded && (
            <div
              className="guia-backdrop"
              aria-hidden="true"
              onClick={() => setExpanded(false)}
            />
          )}

          <section
            className={`guia-modal ${expanded ? "expanded" : ""}`}
            role="dialog"
            aria-modal={expanded}
            aria-label="Chat da assistente educativa guIA"
          >
            <header className="guia-modal-header">
              <div className="guia-modal-identity">
                <div className="guia-modal-avatar">G</div>
                <div>
                  <div className="guia-modal-title-row">
                    <strong>guIA</strong>
                    <span className="guia-live-pill">
                      <span /> Base revisada
                    </span>
                  </div>
                  <small>Emergências cotidianas e escolares</small>
                </div>
              </div>

              <div className="guia-modal-controls">
                {hasConversation && (
                  <button
                    type="button"
                    className="guia-icon-btn"
                    onClick={clearChat}
                    title="Limpar conversa"
                    aria-label="Limpar conversa"
                  >
                    <ChatIcon name="trash" size={16} />
                  </button>
                )}
                <button
                  type="button"
                  className="guia-icon-btn guia-expand-btn"
                  onClick={() => setExpanded((prev) => !prev)}
                  title={expanded ? "Restaurar janela" : "Expandir para tela cheia"}
                  aria-label={expanded ? "Restaurar janela" : "Expandir para tela cheia"}
                >
                  <ChatIcon name={expanded ? "restore" : "expand"} size={16} />
                </button>
                <button
                  type="button"
                  className="guia-icon-btn"
                  onClick={() => {
                    setExpanded(false);
                    onOpenChange(false);
                  }}
                  title="Minimizar chat"
                  aria-label="Minimizar chat"
                >
                  <ChatIcon name="close" size={18} />
                </button>
              </div>
            </header>

            <div className="guia-emergency-strip">
              <span>
                <ChatIcon name="shield" size={14} /> Emergência real agora?
              </span>
              <div className="guia-emergency-links">
                <a href="tel:192" className="guia-call-pill samu">
                  <ChatIcon name="phone" size={12} /> SAMU 192
                </a>
                <a href="tel:193" className="guia-call-pill bombeiros">
                  <ChatIcon name="phone" size={12} /> Bombeiros 193
                </a>
                {trustedContact && (
                  <a
                    href={`tel:+55${trustedContact.phoneDigits}`}
                    className="guia-call-pill trusted"
                    title={`Ligar para ${trustedContact.name} (${trustedContact.formattedPhone})`}
                    aria-label={`Ligar para contato de confiança ${trustedContact.name}`}
                  >
                    <ChatIcon name="user" size={12} /> Ligar: {trustedContact.firstName}
                  </a>
                )}
              </div>
            </div>

            <div className="guia-thread" ref={threadRef} aria-live="polite">
              <div className="guia-thread-inner">
                {messages.map((msg) => {
                  const hasSources = Boolean(msg.sources && msg.sources.length > 0);
                  const displayContent =
                    msg.role === "assistant"
                      ? stripDuplicateBaseLine(msg.content, hasSources)
                      : msg.content;
                  const showSources =
                    msg.role === "assistant" && msg.mode !== "guardrail" && hasSources;
                  const showShare =
                    msg.role === "assistant" &&
                    !msg.isWelcome &&
                    msg.mode !== "error" &&
                    msg.mode !== "guardrail";

                  return (
                    <article
                      className={`guia-msg ${msg.role} ${msg.mode ? `mode-${msg.mode}` : ""}`}
                      key={msg.id}
                    >
                      {msg.role === "assistant" && (
                        <div className="guia-msg-meta">
                          <span className="guia-msg-author">guIA</span>
                          {msg.mode === "local" && (
                            <span className="guia-mode-badge local">
                              Offline · base revisada
                            </span>
                          )}
                          {msg.mode === "guardrail" && (
                            <span className="guia-mode-badge guardrail">
                              Fora do escopo
                            </span>
                          )}
                          {msg.mode === "error" && (
                            <span className="guia-mode-badge error">
                              Falha de conexão
                            </span>
                          )}
                        </div>
                      )}

                      {msg.role === "user" ? (
                        <p className="guia-user-text">{msg.content}</p>
                      ) : (
                        <MarkdownMessage content={displayContent} />
                      )}

                      {msg.role === "assistant" && !msg.isWelcome && (
                        <div className="guia-msg-actions">
                          {speechSupported && (
                            <button
                              type="button"
                              className="guia-mini-action"
                              onClick={() => toggleSpeak(msg)}
                            >
                              <ChatIcon
                                name={speakingId === msg.id ? "stop" : "volume"}
                                size={12}
                              />
                              {speakingId === msg.id ? "Parar áudio" : "Ouvir"}
                            </button>
                          )}
                          <button
                            type="button"
                            className="guia-mini-action"
                            onClick={() => void copyMessage(msg)}
                          >
                            <ChatIcon
                              name={copiedId === msg.id ? "check" : "copy"}
                              size={12}
                            />
                            {copiedId === msg.id ? "Copiado" : "Copiar"}
                          </button>
                          {showShare && (
                            <a
                              className="guia-mini-action whatsapp"
                              href={buildWhatsAppUrl(msg)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Compartilhar orientação no WhatsApp"
                            >
                              <ChatIcon name="whatsapp" size={12} />
                              WhatsApp
                            </a>
                          )}
                        </div>
                      )}

                      {showSources && msg.sources && (
                        <SourcesAccordion sources={msg.sources} messageId={msg.id} />
                      )}
                    </article>
                  );
                })}

                {!hasConversation && !loading && (
                  <div className="guia-suggestions">
                    <span>Perguntas frequentes para testar ou agir rápido</span>
                    <div className="guia-suggestions-grid">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          type="button"
                          key={prompt}
                          onClick={() => void sendMessage(prompt)}
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {followUpChips.length > 0 && (
                  <div className="guia-followups">
                    <span>Continuar sobre este caso</span>
                    <div className="guia-followups-row">
                      {followUpChips.map((chip) => (
                        <button
                          type="button"
                          key={chip}
                          onClick={() => void sendMessage(chip)}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="guia-msg assistant guia-loading">
                    <div className="guia-msg-meta">
                      <span className="guia-msg-author">guIA</span>
                    </div>
                    <div className="guia-typing">
                      <span />
                      <span />
                      <span />
                      <small>
                        {slowLoading
                          ? "Conectando ao assistente… a primeira resposta pode levar cerca de 1 minuto."
                          : "Consultando protocolos revisados..."}
                      </small>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <footer className="guia-composer-wrap">
              {(listening || voiceError) && (
                <div
                  className={`guia-voice-feedback ${voiceError ? "error" : "listening"}`}
                  role="status"
                >
                  {voiceError || "Ouvindo em português… toque no botão vermelho para parar."}
                </div>
              )}
              <div className="guia-composer">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  maxLength={MAX_INPUT_LENGTH}
                  aria-label="Descreva a situação ou dúvida para a guIA"
                  placeholder={
                    listening
                      ? "Pode falar agora..."
                      : "Dúvida sobre primeiros socorros..."
                  }
                  value={input}
                  onChange={(event) => {
                    if (voiceError) setVoiceError("");
                    applyInputValue(event.target.value);
                  }}
                  onKeyDown={handleKeyDown}
                />
                {micSupported && (
                  <button
                    type="button"
                    className={`guia-mic-btn ${listening ? "listening" : ""}`}
                    onClick={toggleListening}
                    disabled={loading}
                    title={listening ? "Parar gravação" : "Falar pergunta"}
                    aria-label={
                      listening ? "Parar gravação de voz" : "Falar pergunta com o microfone"
                    }
                    aria-pressed={listening}
                  >
                    <ChatIcon name={listening ? "stop" : "mic"} size={17} />
                  </button>
                )}
                <button
                  type="button"
                  className="guia-send-btn"
                  onClick={() => void sendMessage(input)}
                  disabled={loading || !input.trim()}
                  aria-label="Enviar pergunta"
                >
                  <ChatIcon name="arrow" size={18} />
                </button>
              </div>
              <div className="guia-composer-note">
                <span>Conteúdo educativo · Não faz diagnóstico nem prescreve remédios</span>
                <span className="guia-kbd-hint">Enter envia · Shift+Enter quebra linha</span>
              </div>
            </footer>
          </section>
        </>
      )}
    </>
  );
}