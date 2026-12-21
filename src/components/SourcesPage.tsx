import type { ReactNode } from "react";
import { SOURCE_MATERIALS, type SourceMaterial } from "../data/sources";

type SourcesIconName =
  | "arrow"
  | "back"
  | "book"
  | "check"
  | "external"
  | "headset"
  | "link"
  | "shield";

function SourceIcon({ name, size = 16 }: { name: SourcesIconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const paths: Record<SourcesIconName, ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h13" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m11 18-6-6 6-6" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
        <path d="M4 5.5v16" />
        <path d="M8 7h8" />
        <path d="M8 11h7" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    external: (
      <>
        <path d="M14 5h5v5" />
        <path d="M10 14 19 5" />
        <path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4" />
      </>
    ),
    headset: (
      <>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <path d="M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 1 1 1z" />
        <path d="M17 19c-.8 1.2-2.1 2-3.5 2H12" />
      </>
    ),
    link: (
      <>
        <path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.8 5.1" />
        <path d="M14 11a5 5 0 0 0-7.07 0L4.8 13.12a5 5 0 0 0 7.07 7.07l1.3-1.3" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 4.5 6v5.5c0 4.4 3 7.8 7.5 9.5 4.5-1.7 7.5-5.1 7.5-9.5V6z" />
        <path d="M12 8v5" />
        <path d="M12 16.5h.01" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith("https://") || trimmed.startsWith("http://");
}

function SourceCard({ item }: { item: SourceMaterial }) {
  const hasValidUrl = isValidHttpUrl(item.url);

  return (
    <article className="source-card">
      <div className="source-card-top">
        <span className={`source-priority-badge ${item.badgeTone}`}>
          {item.priority}
        </span>
        <span className="source-category">{item.category}</span>
      </div>

      <h2>{item.title}</h2>
      <p className="source-org">
        <SourceIcon name="book" size={14} /> {item.organization}
      </p>
      <p className="source-desc">{item.description}</p>

      <div className="source-topics-box">
        <strong>Temas relacionados no GuIA Vital</strong>
        <ul>
          {item.topics.map((topic) => (
            <li key={topic}>
              <SourceIcon name="check" size={13} />
              <span>{topic}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="source-card-footer">
        {hasValidUrl ? (
          <a
            className="source-external-btn"
            href={item.url.trim()}
            target="_blank"
            rel="noopener noreferrer"
          >
            {item.linkLabel} <SourceIcon name="external" size={15} />
          </a>
        ) : (
          <div className="source-link-pending">
            <SourceIcon name="link" size={14} />
            <span>{item.note || "Link oficial ainda não informado."}</span>
          </div>
        )}
      </div>
    </article>
  );
}

export function SourcesPage({
  onBack,
  onOpenQuiz,
  onOpenChat,
}: {
  onBack: () => void;
  onOpenQuiz: () => void;
  onOpenChat: () => void;
}) {
  return (
    <main className="sources-page">
      <div className="sources-page-top">
        <button className="back-link" type="button" onClick={onBack}>
          <SourceIcon name="back" size={16} /> Voltar para o guia
        </button>
        <span className="section-kicker">Transparência e curadoria</span>
        <h1>Materiais originais</h1>
        <p>
          Conheça os manuais e cartilhas utilizados como base para organizar os
          protocolos, as perguntas dos quizzes e as respostas da assistente guIA.
        </p>
      </div>

      <section className="sources-grid" aria-label="Lista de fontes utilizadas">
        {SOURCE_MATERIALS.map((item) => (
          <SourceCard key={item.id} item={item} />
        ))}
      </section>

      <section className="sources-how-section">
        <div className="sources-how-card">
          <span className="sources-how-icon">
            <SourceIcon name="book" size={19} />
          </span>
          <strong>Conteúdo adaptado para leitura clara</strong>
          <p>
            As instruções são sintetizadas em passos curtos e diretos para estudo e
            revisão rápida, preservando a referência de origem.
          </p>
        </div>
        <div className="sources-how-card">
          <span className="sources-how-icon">
            <SourceIcon name="headset" size={19} />
          </span>
          <strong>Fontes verificáveis no chat</strong>
          <p>
            Cada resposta da guIA exibe as fontes consultadas em um painel recolhível
            para você conferir a prioridade do material usado.
          </p>
        </div>
        <div className="sources-how-card">
          <span className="sources-how-icon warn">
            <SourceIcon name="shield" size={19} />
          </span>
          <strong>Caráter estritamente educativo</strong>
          <p>
            O site não substitui treinamento certificado nem atendimento médico. Em
            uma emergência real, ligue para{" "}
            <a href="tel:192">192 (SAMU)</a> ou{" "}
            <a href="tel:193">193 (Bombeiros)</a>.
          </p>
        </div>
      </section>

      <section className="sources-cta-band">
        <div>
          <span className="section-kicker">Pronto para praticar?</span>
          <h2>Teste o que você aprendeu nos quizzes de 5 questões.</h2>
        </div>
        <div className="sources-cta-actions">
          <button type="button" className="sources-btn-secondary" onClick={onOpenChat}>
            <SourceIcon name="headset" size={16} /> Abrir chat da guIA
          </button>
          <button type="button" className="sources-btn-primary" onClick={onOpenQuiz}>
            Ir para os quizzes <SourceIcon name="arrow" size={16} />
          </button>
        </div>
      </section>
    </main>
  );
}