import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { protocols, type Protocol } from "./data/protocols";
import { getQuizQuestions } from "./data/quizQuestions";
import {
  buildQuizDoubtPrompt,
  buildQuizHintPrompt,
  buildQuizSummaryPrompt,
  buildContextualTopicPrompt,
  type ChatAudience,
  type ChatEnvironment,
} from "./utils/quizChat";
import { GuiaChat, type PendingPrompt } from "./components/GuiaChat";
import { AuthPage, type AuthMode } from "./components/AuthPage";
import { SourcesPage } from "./components/SourcesPage";
import {
  NAME_MAX_LENGTH,
  formatBrazilPhone,
  getCurrentUser,
  loadGuestContact,
  logoutUser,
  phoneDigits,
  saveGuestContact,
  syncActiveChatContact,
  updateUserContact,
  updateUserProgress,
  validatePersonName,
  type AuthUser,
  type Contact,
} from "./utils/auth";
import "./components/guia-chat.css";
import "./components/auth.css";
import "./components/hero-carousel.css";
import "./components/sources-page.css";
import "./components/quiz-page.css";
import "./components/ui-fixes.css";
import "./components/dark-mode.css";

type View = "home" | "progress" | "quiz" | "auth" | "sources";
type Theme = "light" | "dark";
type SpeechStatus = "idle" | "playing" | "paused";
type IconName =
  | "arrow"
  | "back"
  | "book"
  | "brain"
  | "chart"
  | "check"
  | "chevron"
  | "clock"
  | "close"
  | "emergency"
  | "headset"
  | "menu"
  | "message"
  | "moon"
  | "pause"
  | "phone"
  | "play"
  | "rotate"
  | "save"
  | "stop"
  | "sun"
  | "user"
  | "volume";

const THEME_STORAGE_KEY = "guiavital-theme";

const SIDEBAR_QUICK_TOPICS = [
  "Engasgo",
  "Queimadura",
  "Não respira",
  "Convulsão",
  "Animais peçonhentos",
];

const HELP_SLIDES: {
  number: string;
  title: string;
  description: string;
  icon: IconName;
  tone: string;
}[] = [
  {
    number: "01",
    title: "Escolha um tema",
    description: "Orientações educativas",
    icon: "book",
    tone: "teal",
  },
  {
    number: "02",
    title: "Leia ou ouça",
    description: "Passos curtos e claros",
    icon: "volume",
    tone: "coral",
  },
  {
    number: "03",
    title: "Aprenda sempre",
    description: "Treine antes de precisar",
    icon: "book",
    tone: "gold",
  },
];

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></>,
    back: <><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16" /><path d="M8 7h8" /><path d="M8 11h7" /></>,
    brain: <><path d="M9.5 4.5a3 3 0 0 0-5.2 2.1A3.3 3.3 0 0 0 5 13a3.1 3.1 0 0 0 3.8 4.8A3.2 3.2 0 0 0 15 18a3 3 0 0 0 4-4.8 3.3 3.3 0 0 0 .7-6.4A3 3 0 0 0 14.5 4.5 3.2 3.2 0 0 0 9.5 4.5Z" /><path d="M12 5v14M8.5 8.5h2M13.5 15.5h2" /></>,
    chart: <><path d="M5 20V10M12 20V4M19 20v-7" /><path d="M3 20h18" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    close: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    emergency: <><path d="M12 3 4.5 6v5.5c0 4.4 3 7.8 7.5 9.5 4.5-1.7 7.5-5.1 7.5-9.5V6z" /><path d="M12 8v5" /><path d="M12 16.5h.01" /></>,
    headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><path d="M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 1 1 1z" /><path d="M17 19c-.8 1.2-2.1 2-3.5 2H12" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    message: <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l1.9-5.4A8.5 8.5 0 1 1 21 11.5Z" />,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
    pause: <><path d="M8 5v14M16 5v14" /></>,
    phone: <><path d="M6.5 4h3l1.5 4-2 1.5a13 13 0 0 0 5.5 5.5l1.5-2 4 1.5v3c0 1-1 2-3 2C10.4 19.5 4.5 13.6 4.5 7c0-2 1-3 2-3Z" /></>,
    play: <path d="m9 5 10 7-10 7z" fill="currentColor" stroke="none" />,
    rotate: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
    save: <><path d="M5 4h12l2 2v14H5z" /><path d="M8 4v6h8V4M8 20v-6h8v6" /></>,
    stop: <rect x="6" y="6" width="12" height="12" rx="1" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>,
    user: <><circle cx="12" cy="8" r="3" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
    volume: <><path d="M4 10v4h3l4 3V7l-4 3z" /><path d="M15 9.5a4 4 0 0 1 0 5M17.5 7a7.5 7.5 0 0 1 0 10" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <a className="brand" href="#top" onClick={onClick} aria-label="GuIA Vital, início">
      <span className="brand-mark">G</span>
      <span>Gu<span className="brand-ia">IA</span> Vital</span>
    </a>
  );
}

function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const goToPrev = useCallback(() => {
    setActive((prev) => (prev - 1 + HELP_SLIDES.length) % HELP_SLIDES.length);
  }, []);

  const goToNext = useCallback(() => {
    setActive((prev) => (prev + 1) % HELP_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isHovered || isFocused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % HELP_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isHovered, isFocused]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToNext();
    }
  };

  return (
    <aside
      className="hero-carousel"
      id="como-funciona"
      role="region"
      aria-roledescription="carrossel"
      aria-label="Como o GuIA Vital ajuda"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onTouchStart={(event) => {
        touchStartXRef.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchStartXRef.current === null) return;
        const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const delta = touchStartXRef.current - endX;
        touchStartXRef.current = null;
        if (delta > 40) goToNext();
        else if (delta < -40) goToPrev();
      }}
    >
      <div className="hero-carousel-head">
        <span className="hero-carousel-mark">
          <Icon name="brain" size={19} />
        </span>
        <div className="hero-carousel-heading">
          <strong>Como o GuIA Vital ajuda</strong>
          <small>Informação certa, no momento certo.</small>
        </div>
      </div>

      <div className="hero-carousel-viewport">
        <div
          className="hero-carousel-track"
          style={{ transform: `translateX(-${active * 100}%)` }}
          aria-live={isHovered || isFocused ? "polite" : "off"}
        >
          {HELP_SLIDES.map((slide, index) => (
            <div
              className="hero-carousel-slide"
              key={slide.number}
              role="group"
              aria-roledescription="slide"
              aria-label={`Passo ${index + 1} de ${HELP_SLIDES.length}`}
              aria-hidden={active !== index}
            >
              <div className="hero-slide-card">
                <div className="hero-slide-top">
                  <span className="hero-slide-number">{slide.number}</span>
                  <span className={`hero-slide-icon ${slide.tone}`}>
                    <Icon name={slide.icon} size={20} />
                  </span>
                </div>
                <strong>{slide.title}</strong>
                <p>{slide.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="hero-carousel-footer">
        <div className="hero-carousel-dots" aria-label="Escolher passo">
          {HELP_SLIDES.map((slide, index) => (
            <button
              key={slide.number}
              type="button"
              className={`hero-carousel-dot ${active === index ? "active" : ""}`}
              aria-label={`Ir para o passo ${slide.number}: ${slide.title}`}
              aria-current={active === index ? "true" : undefined}
              onClick={() => setActive(index)}
            />
          ))}
        </div>

        <div className="hero-carousel-controls">
          <button
            type="button"
            className="hero-carousel-btn"
            aria-label="Slide anterior"
            onClick={goToPrev}
          >
            <span className="flip-icon">
              <Icon name="chevron" size={16} />
            </span>
          </button>
          <button
            type="button"
            className="hero-carousel-btn"
            aria-label="Próximo slide"
            onClick={goToNext}
          >
            <Icon name="chevron" size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function ProtocolCard({ protocol, onSelect }: { protocol: Protocol; onSelect: (protocol: Protocol) => void }) {
  const icon = protocol.id === "engasgo" || protocol.id === "animais-peconhentos"
    ? "emergency"
    : protocol.id === "convulsao"
      ? "brain"
      : "headset";
  return <button className="protocol-card" onClick={() => onSelect(protocol)}><span className={`protocol-icon ${protocol.color}`}><Icon name={icon} size={23} /></span><span className="protocol-copy"><strong>{protocol.title}</strong><small>{protocol.summary}</small><em><Icon name="clock" size={14} /> {protocol.time}</em></span><Icon name="chevron" size={18} /></button>;
}

function VoiceControls({ protocol }: { protocol: Protocol }) {
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  const cancelSpeech = useCallback(() => {
    utteranceRef.current = null;
    if (supported) window.speechSynthesis.cancel();
    setStatus("idle");
  }, [supported]);

  useEffect(() => {
    cancelSpeech();
    return () => {
      utteranceRef.current = null;
      if (supported) window.speechSynthesis.cancel();
    };
  }, [protocol.id, supported, cancelSpeech]);

  const speak = () => {
    if (!supported) return;
    utteranceRef.current = null;
    window.speechSynthesis.cancel();
    const text = `Protocolo de ${protocol.title}. ${protocol.steps
      .map((step, index) => `Passo ${index + 1}: ${step}`)
      .join(" ")}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-BR";
    utterance.rate = 0.92;
    utterance.onstart = () => {
      if (utteranceRef.current === utterance) setStatus("playing");
    };
    utterance.onpause = () => {
      if (utteranceRef.current === utterance) setStatus("paused");
    };
    utterance.onresume = () => {
      if (utteranceRef.current === utterance) setStatus("playing");
    };
    utterance.onend = () => {
      if (utteranceRef.current === utterance) {
        utteranceRef.current = null;
        setStatus("idle");
      }
    };
    utterance.onerror = () => {
      if (utteranceRef.current === utterance) {
        utteranceRef.current = null;
        setStatus("idle");
      }
    };
    utteranceRef.current = utterance;
    setStatus("playing");
    window.speechSynthesis.speak(utterance);
  };

  const pause = () => {
    if (!supported || status !== "playing") return;
    window.speechSynthesis.pause();
    setStatus("paused");
  };

  const resume = () => {
    if (!supported || status !== "paused") return;
    window.speechSynthesis.resume();
    setStatus("playing");
  };

  const statusText = !supported
    ? "Voz não disponível neste navegador"
    : status === "playing"
      ? `Reproduzindo: ${protocol.title}`
      : status === "paused"
        ? "Áudio pausado — clique em Retomar"
        : "Áudio em português brasileiro";

  return (
    <div className="voice-box">
      <div className="voice-heading">
        <span className="voice-dot">
          <Icon name="volume" size={16} />
        </span>
        <span>
          <strong>Ouvir instruções</strong>
          <small className={status === "paused" ? "voice-status-paused" : ""}>
            {statusText}
          </small>
        </span>
      </div>
      <div className="voice-actions">
        {status === "paused" ? (
          <>
            <button type="button" className="voice-btn resume" onClick={resume}>
              <Icon name="play" size={15} /> Retomar
            </button>
            <button type="button" className="voice-btn" onClick={speak}>
              <Icon name="rotate" size={15} /> Reiniciar
            </button>
            <button type="button" className="voice-btn" onClick={cancelSpeech}>
              <Icon name="stop" size={15} /> Parar
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="voice-btn primary"
              onClick={speak}
              disabled={!supported}
            >
              <Icon name={status === "playing" ? "volume" : "play"} size={15} />{" "}
              {status === "playing" ? "Reiniciar" : "Iniciar"}
            </button>
            <button
              type="button"
              className="voice-btn"
              onClick={pause}
              disabled={!supported || status !== "playing"}
            >
              <Icon name="pause" size={15} /> Pausar
            </button>
            <button
              type="button"
              className="voice-btn"
              onClick={cancelSpeech}
              disabled={!supported || status === "idle"}
            >
              <Icon name="stop" size={15} /> Parar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function QuizPage({
  protocol,
  isCompleted,
  isLoggedIn,
  onMarkComplete,
  onSelectTopic,
  onOpenSources,
  onAskAI,
  onBack,
}: {
  protocol: Protocol;
  isCompleted: boolean;
  isLoggedIn: boolean;
  onMarkComplete: () => void;
  onSelectTopic: (protocol: Protocol) => void;
  onOpenSources: () => void;
  onAskAI: (prompt: string) => void;
  onBack: () => void;
}) {
  const questions = useMemo(() => getQuizQuestions(protocol), [protocol]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  const total = questions.length;
  const currentQuestion = questions[step] ?? questions[0];
  const selectedAnswer = answers[step];
  const answered = selectedAnswer !== undefined;
  const isCorrect = answered && selectedAnswer === currentQuestion.answer;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q, index) => (answers[index] === q.answer ? acc + 1 : acc),
    0,
  );
  const allAnswered = answeredCount === total;
  const progressPercent = showSummary
    ? 100
    : Math.round(((step + 1) / total) * 100);
  const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const handleSelectOption = (index: number) => {
    if (answered) return;
    setAnswers((prev) => ({ ...prev, [step]: index }));
  };

  const handleRestart = () => {
    setAnswers({});
    setStep(0);
    setShowSummary(false);
  };

  const resultTone =
    scorePercent >= 80 ? "high" : scorePercent >= 60 ? "mid" : "low";
  const resultMessage =
    scorePercent === 100
      ? "Excelente! Você acertou todas as questões deste tema."
      : scorePercent >= 60
        ? "Bom trabalho! Vale revisar os pontos errados abaixo ou tirar dúvidas com a guIA."
        : "Sem problema — revise as explicações de cada questão ou peça ajuda à guIA.";

  return (
    <main className="quiz-page">
      <div className="quiz-page-top">
        <button className="back-link" type="button" onClick={onBack}>
          <Icon name="back" size={16} /> Voltar para o guia
        </button>
        <span className="section-kicker">Modo de estudo · Quiz</span>
        <h1>
          Vamos revisar <span>{protocol.title.toLowerCase()}</span>?
        </h1>
        <p>
          Responda às {total} questões com calma. Cada alternativa traz uma
          explicação rápida baseada nos{" "}
          <button
            type="button"
            className="source-inline-link"
            onClick={onOpenSources}
          >
            materiais originais
          </button>
          .
        </p>
      </div>

      <section className="quiz-stage">
        <div className="quiz-stage-card">
          <div className="quiz-topic">
            <span className={`protocol-icon ${protocol.color}`}>
              <Icon
                name={protocol.id === "animais-peconhentos" ? "emergency" : "brain"}
                size={22}
              />
            </span>
            <div>
              <span className="section-kicker">Tema atual</span>
              <strong>{protocol.title}</strong>
            </div>
            <span className="quiz-counter">
              {showSummary ? "Resultado final" : `${step + 1} de ${total}`}
            </span>
          </div>

          <div className="quiz-progress-block">
            <div className="quiz-progress-meta">
              <span>
                {showSummary
                  ? `${correctCount} de ${total} acertos`
                  : `Questão ${step + 1} de ${total}`}
              </span>
              <span>
                {answeredCount}/{total} respondidas
              </span>
            </div>
            <div className="quiz-progress-bar" aria-hidden="true">
              <span style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="quiz-step-dots" aria-label="Navegação das questões">
              {questions.map((_, index) => {
                const userAns = answers[index];
                const stateClass =
                  userAns === undefined
                    ? ""
                    : userAns === questions[index].answer
                      ? "correct"
                      : "wrong";
                return (
                  <button
                    key={index}
                    type="button"
                    className={`quiz-step-dot ${stateClass} ${
                      !showSummary && step === index ? "active" : ""
                    }`}
                    aria-label={`Ir para questão ${index + 1}`}
                    aria-current={!showSummary && step === index ? "step" : undefined}
                    onClick={() => {
                      setShowSummary(false);
                      setStep(index);
                    }}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {showSummary ? (
            <div className="quiz-result-box">
              <div className={`quiz-score-ring ${resultTone}`}>
                <strong>
                  {correctCount}/{total}
                </strong>
                <span>{scorePercent}%</span>
              </div>
              <h2>Revisão concluída</h2>
              <p>{resultMessage}</p>
              {!isLoggedIn && (
                <small className="privacy-note">
                  Entre na sua conta para salvar seu progresso.
                </small>
              )}

              <ul className="quiz-review-list">
                {questions.map((q, index) => {
                  const userAns = answers[index];
                  const ok = userAns === q.answer;
                  return (
                    <li key={q.question} className="quiz-review-row">
                      <button
                        type="button"
                        className="quiz-review-main"
                        onClick={() => {
                          setShowSummary(false);
                          setStep(index);
                        }}
                      >
                        <span className={`quiz-review-badge ${ok ? "ok" : "err"}`}>
                          {index + 1}
                        </span>
                        <span className="quiz-review-text">{q.question}</span>
                        <Icon name={ok ? "check" : "emergency"} size={16} />
                      </button>
                      {userAns !== undefined && (
                        <button
                          type="button"
                          className="quiz-review-ask"
                          onClick={() =>
                            onAskAI(
                              buildQuizDoubtPrompt(protocol, q, index, total, userAns),
                            )
                          }
                        >
                          <Icon name="message" size={14} /> Perguntar
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="quiz-result-actions">
                <button
                  type="button"
                  className="quiz-nav-btn"
                  onClick={handleRestart}
                >
                  Refazer quiz
                </button>
                <button
                  type="button"
                  className="quiz-nav-btn"
                  onClick={() =>
                    onAskAI(buildQuizSummaryPrompt(protocol, questions, answers))
                  }
                >
                  <Icon name="headset" size={16} />{" "}
                  {correctCount === total
                    ? "Revisar pontos-chave com a guIA"
                    : "Revisar erros com a guIA"}
                </button>
                <button
                  type="button"
                  className="quiz-nav-btn primary"
                  onClick={onMarkComplete}
                >
                  <Icon name="check" size={16} />{" "}
                  {isCompleted ? "Tema concluído" : "Marcar tema como concluído"}
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2>{currentQuestion.question}</h2>
              <div className="quiz-page-options">
                {currentQuestion.options.map((option, index) => {
                  const chosen = selectedAnswer === index;
                  const optionIsCorrect = index === currentQuestion.answer;
                  const classes = [
                    answered ? "locked" : "",
                    chosen ? (isCorrect ? "correct" : "wrong") : "",
                    answered && !chosen && optionIsCorrect ? "correct-hint" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <button
                      key={option}
                      type="button"
                      className={classes}
                      disabled={answered}
                      onClick={() => handleSelectOption(index)}
                    >
                      <span className="option-letter">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span>{option}</span>
                      {(chosen || (answered && optionIsCorrect)) && (
                        <Icon
                          name={optionIsCorrect ? "check" : "emergency"}
                          size={17}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className={`guia-explanation ${isCorrect ? "positive" : ""}`}>
                  <div className="guia-avatar">
                    <span>G</span>
                  </div>
                  <div>
                    <span className="section-kicker">A guIA explica</span>
                    <p>
                      {isCorrect ? "Muito bem. " : "Vamos revisar. "}
                      {currentQuestion.explanation}
                    </p>
                    <small>
                      {currentQuestion.source
                        ? `Fonte: ${currentQuestion.source} · ${currentQuestion.locator} · ${currentQuestion.reviewedAt}`
                        : "Explicação educativa baseada nos manuais de referência."}
                    </small>
                    <div>
                      <button
                        type="button"
                        className="quiz-ask-ai-btn"
                        onClick={() =>
                          onAskAI(
                            buildQuizDoubtPrompt(
                              protocol,
                              currentQuestion,
                              step,
                              total,
                              selectedAnswer,
                            ),
                          )
                        }
                      >
                        <Icon name="message" size={14} />{" "}
                        {isCorrect
                          ? "Aprofundar esta questão com a guIA"
                          : "Tirar dúvida com a guIA sobre esta questão"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="quiz-nav-row">
                <button
                  type="button"
                  className="quiz-nav-btn"
                  disabled={step === 0}
                  onClick={() => setStep((prev) => Math.max(0, prev - 1))}
                >
                  <Icon name="back" size={15} /> Anterior
                </button>

                {!answered && (
                  <button
                    type="button"
                    className="quiz-hint-inline-btn"
                    onClick={() =>
                      onAskAI(
                        buildQuizHintPrompt(protocol, currentQuestion, step, total),
                      )
                    }
                  >
                    <Icon name="headset" size={14} /> Pedir dica sem ver a resposta
                  </button>
                )}

                {step < total - 1 ? (
                  <button
                    type="button"
                    className="quiz-nav-btn primary"
                    disabled={!answered}
                    onClick={() => setStep((prev) => Math.min(total - 1, prev + 1))}
                  >
                    Próxima questão <Icon name="arrow" size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="quiz-nav-btn primary"
                    disabled={!allAnswered}
                    onClick={() => setShowSummary(true)}
                  >
                    Ver resultado final <Icon name="arrow" size={15} />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="quiz-topics">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Continue aprendendo</span>
            <h2>Escolha outro tema</h2>
          </div>
          <span className="result-count">{protocols.length} temas</span>
        </div>
        <div className="quiz-topic-grid">
          {protocols
            .filter((item) => item.id !== protocol.id)
            .map((item) => (
              <ProtocolCard
                key={item.id}
                protocol={item}
                onSelect={onSelectTopic}
              />
            ))}
        </div>
      </section>
    </main>
  );
}

function ProgressPage({
  currentUser,
  completed,
  contact,
  onContactChange,
  onSaveContact,
  onStudy,
  onBack,
  onOpenAuth,
  onLogout,
  contactError,
}: {
  currentUser: AuthUser | null;
  completed: string[];
  contact: Contact;
  onContactChange: (contact: Contact) => void;
  onSaveContact: () => void;
  onStudy: (protocol: Protocol) => void;
  onBack: () => void;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
  contactError: string;
}) {
  const progress = Math.round((completed.length / protocols.length) * 100);
  const remaining = protocols.length - completed.length;
  return (
    <main className="progress-page">
      <div className="progress-page-top">
        <button className="back-link" onClick={onBack}>
          <Icon name="back" size={16} /> Voltar para o guia
        </button>
        <span className="section-kicker">Área de aprendizagem</span>
        <h1>Seu progresso</h1>
        <p>Acompanhe o que você já revisou e escolha o próximo tema para estudar.</p>
      </div>

      {currentUser ? (
        <div className="account-banner">
          <div className="account-banner-info">
            <span className="account-banner-avatar">
              {currentUser.name.trim().charAt(0).toUpperCase()}
            </span>
            <div>
              <strong>{currentUser.name}</strong>
              <small>{currentUser.email} · Progresso salvo nesta conta</small>
            </div>
          </div>
          <div className="account-banner-actions">
            <button type="button" className="account-btn-quiet" onClick={onLogout}>
              Sair da conta
            </button>
          </div>
        </div>
      ) : (
        <div className="account-banner guest">
          <div className="account-banner-info">
            <span className="account-banner-avatar">
              <Icon name="user" size={19} />
            </span>
            <div>
              <strong>Salve seu progresso em uma conta</strong>
              <small>
                Entre na sua conta para salvar seu progresso. Os protocolos e quizzes
                continuam disponíveis sem login.
              </small>
            </div>
          </div>
          <div className="account-banner-actions">
            <button
              type="button"
              className="account-btn-quiet"
              onClick={() => onOpenAuth("login")}
            >
              Entrar
            </button>
            <button
              type="button"
              className="account-btn-primary"
              onClick={() => onOpenAuth("register")}
            >
              Criar conta
            </button>
          </div>
        </div>
      )}

      <div className="progress-summary">
        <div className="summary-card summary-main">
          <span className="summary-icon">
            <Icon name="chart" size={21} />
          </span>
          <div>
            <small>Progresso geral</small>
            <strong>{progress}%</strong>
            <p>{completed.length} de {protocols.length} temas concluídos</p>
          </div>
          <div className="summary-progress">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="summary-card">
          <span className="summary-icon green">
            <Icon name="check" size={21} />
          </span>
          <div>
            <small>Concluídos</small>
            <strong>{completed.length}</strong>
            <p>temas revisados</p>
          </div>
        </div>
        <div className="summary-card">
          <span className="summary-icon gold">
            <Icon name="book" size={21} />
          </span>
          <div>
            <small>Próximo passo</small>
            <strong>{remaining}</strong>
            <p>temas para estudar</p>
          </div>
        </div>
      </div>

      <div className="progress-columns">
        <section className="study-list-card">
          <div className="area-heading">
            <div>
              <h2>Trilha de primeiros socorros</h2>
              <p>Revise os temas no seu ritmo.</p>
            </div>
            <span className="result-count">{completed.length}/{protocols.length}</span>
          </div>
          <div className="study-list">
            {protocols.map((protocol) => {
              const done = completed.includes(protocol.id);
              return (
                <div className="study-list-row" key={protocol.id}>
                  <span className={`study-status ${done ? "done" : ""}`}>
                    <Icon name={done ? "check" : "book"} size={15} />
                  </span>
                  <div>
                    <strong>{protocol.title}</strong>
                    <small>{done ? "Tema concluído" : protocol.category}</small>
                  </div>
                  <button onClick={() => onStudy(protocol)}>
                    {done ? "Revisar" : "Estudar"} <Icon name="arrow" size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="contact-card">
          <span className="contact-icon">
            <Icon name="user" size={22} />
          </span>
          <span className="section-kicker">Contato de confiança</span>
          <h2>Tenha alguém por perto.</h2>
          <p>
            Salve um contato para abrir uma ligação rapidamente. O GuIA Vital nunca liga
            automaticamente.
          </p>
          <label>
            Nome
            <input
              value={contact.name}
              maxLength={NAME_MAX_LENGTH}
              onChange={(event) =>
                onContactChange({
                  ...contact,
                  name: event.target.value.slice(0, NAME_MAX_LENGTH),
                })
              }
              placeholder="Ex.: Maria da Silva"
            />
            <small className="field-counter">
              {contact.name.length}/{NAME_MAX_LENGTH} caracteres
            </small>
          </label>
          <label>
            Telefone
            <input
              className={contactError ? "input-error" : ""}
              value={contact.phone}
              maxLength={15}
              onChange={(event) =>
                onContactChange({
                  ...contact,
                  phone: formatBrazilPhone(event.target.value),
                })
              }
              placeholder="(11) 99999-9999"
              inputMode="tel"
              autoComplete="tel"
            />
          </label>
          {contactError && <small className="field-error">{contactError}</small>}
          <button className="save-contact" onClick={onSaveContact}>
            <Icon name="save" size={16} /> Salvar contato
          </button>
          {phoneDigits(contact.phone).length === 11 && (
            <a className="call-contact" href={`tel:+55${phoneDigits(contact.phone)}`}>
              <Icon name="phone" size={16} /> Ligar para {contact.name || "o contato"}
            </a>
          )}
          <small className="privacy-note">
            <Icon name="check" size={13} />{" "}
            {currentUser
              ? "Salvo na sua conta neste dispositivo"
              : "Salvo somente neste dispositivo"}
          </small>
        </aside>
      </div>

      <div className="progress-note">
        <Icon name="emergency" size={19} />
        <p>
          <strong>Aprender é prevenção.</strong> Este progresso é educativo e não
          representa certificação em primeiros socorros. Em uma emergência, acione o
          serviço oficial.
        </p>
      </div>
    </main>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [view, setView] = useState<View>("home");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [selected, setSelected] = useState<Protocol>(protocols[0]);
  const [chatOpen, setChatOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<PendingPrompt | null>(null);
  const [chatEnvironment, setChatEnvironment] = useState<ChatEnvironment>("casa");
  const [chatAudience, setChatAudience] = useState<ChatAudience>("adulto");
  const [completed, setCompleted] = useState<string[]>(() => currentUser?.completed ?? []);
  const [contact, setContact] = useState<Contact>(() => {
    return currentUser?.contact ?? loadGuestContact();
  });
  const [toastMessage, setToastMessage] = useState("");
  const [contactError, setContactError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignora erro caso storage esteja bloqueado.
    }
  }, [theme]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [menuOpen]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(""), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    syncActiveChatContact(contact);
  }, [currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

  const progress = Math.round((completed.length / protocols.length) * 100);
  const goHome = () => {
    setView("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const goToWorkspace = () => {
    setView("home");
    setTimeout(
      () =>
        document
          .getElementById("workspace")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      0,
    );
  };
  const openProgress = () => {
    setView("progress");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openSources = () => {
    setView("sources");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openAuth = (nextMode: AuthMode) => {
    setAuthMode(nextMode);
    setView("auth");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openQuiz = (protocol = selected) => {
    setSelected(protocol);
    setView("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openChatWithPrompt = (text: string) => {
    setChatOpen(true);
    setPendingPrompt({ id: Date.now(), text });
  };
  const openContextualTopic = (topic: string) => {
    openChatWithPrompt(
      buildContextualTopicPrompt(topic, {
        environment: chatEnvironment,
        audience: chatAudience,
      }),
    );
  };
  const handlePromptConsumed = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  const markComplete = (targetId?: string) => {
    const id = targetId ?? selected.id;
    if (completed.includes(id)) return;
    const next = [...completed, id];
    setCompleted(next);
    if (!currentUser) {
      showToast("Tema marcado como concluído!");
      return;
    }
    const updated = updateUserProgress(currentUser.id, next);
    if (updated) setCurrentUser(updated);
    showToast("Tema salvo na sua conta!");
  };

  const saveContact = () => {
    const cleanedName = contact.name.trim();
    const digits = phoneDigits(contact.phone);
    const nameErr = validatePersonName(cleanedName, "o nome da pessoa de confiança");
    if (nameErr) {
      setContactError(nameErr);
      return;
    }
    if (digits.length !== 11) {
      setContactError("Informe um celular brasileiro completo: (11) 99999-9999.");
      return;
    }
    const cleanedContact: Contact = {
      name: cleanedName,
      phone: formatBrazilPhone(contact.phone),
    };
    setContact(cleanedContact);
    if (currentUser) {
      const updated = updateUserContact(currentUser.id, cleanedContact);
      if (updated) setCurrentUser(updated);
    } else {
      saveGuestContact(cleanedContact);
    }
    syncActiveChatContact(cleanedContact);
    setContactError("");
    showToast(
      currentUser
        ? "Contato salvo na sua conta"
        : "Contato salvo neste dispositivo",
    );
  };

  const handleAuthSuccess = (user: AuthUser, action: AuthMode) => {
    setCurrentUser(user);
    setCompleted(user.completed);
    setContact(user.contact);
    setContactError("");
    syncActiveChatContact(user.contact);
    const firstName = user.name.trim().split(/\s+/)[0];
    showToast(
      action === "register"
        ? `Conta criada! Bem-vindo(a), ${firstName}.`
        : `Bem-vindo(a) de volta, ${firstName}!`,
    );
    setView("progress");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    logoutUser();
    const guestContact = loadGuestContact();
    setCurrentUser(null);
    setCompleted([]);
    setContact(guestContact);
    setContactError("");
    syncActiveChatContact(guestContact);
    showToast("Você saiu da sua conta.");
    setView("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToQuiz = (protocol: Protocol) => {
    setSelected(protocol);
    openQuiz(protocol);
  };

  const homeContent = (
    <main>
      <section className="hero">
        <div className="hero-inner hero-inner-carousel">
          <div className="hero-copy">
            <h1>
              Clareza para agir
              <br />
              <span>quando importa.</span>
            </h1>
            <p>
              Um guia inteligente de primeiros socorros para aprender com calma e
              encontrar orientações objetivas quando você mais precisa.
            </p>
            <div className="hero-actions">
              <button className="cta cta-coral" onClick={goToWorkspace}>
                <Icon name="book" size={20} /> Ver orientações{" "}
                <Icon name="arrow" size={18} />
              </button>
              <button className="cta cta-quiet" onClick={goToWorkspace}>
                <Icon name="book" size={19} /> Quero estudar
              </button>
            </div>
            <div className="trust-row">
              <span>
                <Icon name="check" size={16} /> Protocolos organizados
              </span>
              <span>
                <Icon name="check" size={16} /> Linguagem simples
              </span>
              <span>
                <Icon name="check" size={16} /> Sem diagnóstico
              </span>
            </div>
          </div>

          <HeroCarousel />
        </div>
      </section>

      <section className="study-banner">
        <div className="study-banner-copy">
          <span className="section-kicker">Aprendizado que fica</span>
          <h2>Treine agora para se sentir mais preparado depois.</h2>
          <p>
            Conhecimento não substitui o socorro profissional, mas pode ajudar você a
            manter a calma e tomar as primeiras atitudes com mais segurança.
          </p>
          <button className="cta cta-dark" onClick={goToWorkspace}>
            Conhecer o modo estudo <Icon name="arrow" size={18} />
          </button>
        </div>
        <div className="study-stat">
          <div className="stat-ring">
            <strong>{completed.length}</strong>
            <span>de {protocols.length}</span>
          </div>
          <p>
            temas revisados
            <br />
            <strong>por você</strong>
          </p>
        </div>
      </section>
      <section className="workspace-section" id="workspace">
        <div className="workspace-grid">
          <div className="protocols-area">
            <div className="area-heading">
              <div>
                <span className="section-kicker">Aprender</span>
                <h3>Treine um tema</h3>
                <p>Aprenda no seu ritmo e abra o quiz quando estiver pronto.</p>
              </div>
              <span className="result-count">{protocols.length} temas</span>
            </div>
            <div className="protocol-grid" id="protocolos">
              {protocols.map((protocol) => (
                <ProtocolCard
                  protocol={protocol}
                  onSelect={setSelected}
                  key={protocol.id}
                />
              ))}
            </div>
            <div className="selected-protocol">
              <div className="selected-top">
                <div>
                  <span className="selected-label">Tema de estudo</span>
                  <h3>{selected.title}</h3>
                  <p>{selected.summary}</p>
                </div>
                <span className={`level-badge ${selected.color}`}>
                  <span /> {selected.level}
                </span>
              </div>
              <div className="steps-list">
                {selected.steps.map((step, index) => (
                  <div className="step-row" key={step}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <p>{step}</p>
                  </div>
                ))}
              </div>
              <div className="avoid-callout">
                <Icon name="emergency" size={19} />
                <div>
                  <strong>Evite</strong>
                  <p>{selected.avoid}</p>
                </div>
              </div>
              <VoiceControls protocol={selected} />
              <div className="study-quiz-cta">
                <div>
                  <span className="section-kicker">Pronto para revisar?</span>
                  <strong>
                    Responda {getQuizQuestions(selected).length} questões sobre{" "}
                    {selected.title.toLowerCase()}.
                  </strong>
                </div>
                <button onClick={() => openQuiz(selected)}>
                  Abrir quiz <Icon name="arrow" size={15} />
                </button>
              </div>
              <div className="study-actions">
                <button
                  className="complete-button"
                  onClick={() => markComplete()}
                >
                  <Icon name="check" size={16} />{" "}
                  {completed.includes(selected.id)
                    ? "Tema concluído"
                    : "Marcar como concluído"}
                </button>
                <div className="source-line">
                  <Icon name="check" size={14} /> {selected.source} · {selected.reviewedAt} ·{" "}
                  <button
                    type="button"
                    className="source-inline-link"
                    onClick={openSources}
                  >
                    Ver materiais originais
                  </button>
                </div>
              </div>
            </div>
          </div>
          <aside className="side-column">
            <div className="samu-card">
              <div className="samu-top">
                <span className="samu-icon">
                  <Icon name="headset" size={20} />
                </span>
                <span className="urgent-label">Canais oficiais</span>
              </div>
              <h3>Atendimento e orientação.</h3>
              <p>O GuIA Vital é educativo e não substitui atendimento profissional.</p>
              <div className="official-channels">
                <a className="samu-button" href="tel:192">
                  <span>Ligar para o SAMU</span>
                  <strong>192 <Icon name="arrow" size={17} /></strong>
                </a>
                <a className="samu-button" href="tel:193">
                  <span>Ligar para os Bombeiros</span>
                  <strong>193 <Icon name="arrow" size={17} /></strong>
                </a>
                <a
                  className="samu-button"
                  href="https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/ciatox"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Consultar CIATox do estado</span>
                  <strong>CIATox <Icon name="arrow" size={17} /></strong>
                </a>
              </div>
              <small>As ligações são iniciadas somente com sua confirmação.</small>
            </div>
            <div className="guia-launch-card">
              <div className="guia-launch-top">
                <div>
                  <span className="section-kicker">Assistente guIA</span>
                  <h3>Converse por situação</h3>
                </div>
                <div className="guia-launch-avatar">G</div>
              </div>
              <p className="guia-launch-desc">
                Informe o ambiente e a faixa etária para receber orientações educativas
                adequadas ao contexto.
              </p>

              <div className="guia-context-box" aria-label="Contexto para a assistente guIA">
                <div className="guia-context-row">
                  <span className="guia-context-label">Ambiente</span>
                  <div className="guia-context-pills">
                    <button
                      type="button"
                      className={`guia-context-pill ${chatEnvironment === "casa" ? "active" : ""}`}
                      onClick={() => setChatEnvironment("casa")}
                    >
                      Casa
                    </button>
                    <button
                      type="button"
                      className={`guia-context-pill ${chatEnvironment === "escola" ? "active" : ""}`}
                      onClick={() => setChatEnvironment("escola")}
                    >
                      Escola
                    </button>
                  </div>
                </div>
                <div className="guia-context-row">
                  <span className="guia-context-label">Público</span>
                  <div className="guia-context-pills">
                    <button
                      type="button"
                      className={`guia-context-pill ${chatAudience === "adulto" ? "active" : ""}`}
                      onClick={() => setChatAudience("adulto")}
                    >
                      Adulto
                    </button>
                    <button
                      type="button"
                      className={`guia-context-pill ${chatAudience === "crianca" ? "active" : ""}`}
                      onClick={() => setChatAudience("crianca")}
                    >
                      Criança
                    </button>
                    <button
                      type="button"
                      className={`guia-context-pill ${chatAudience === "bebe" ? "active" : ""}`}
                      onClick={() => setChatAudience("bebe")}
                    >
                      Bebê
                    </button>
                  </div>
                </div>
              </div>

              <div className="guia-launch-chips">
                {SIDEBAR_QUICK_TOPICS.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => openContextualTopic(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="guia-launch-btn"
                onClick={() => setChatOpen(true)}
              >
                <Icon name="headset" size={17} />{" "}
                {chatOpen ? "Voltar ao chat" : "Abrir chat da guIA"}{" "}
                <Icon name="arrow" size={16} />
              </button>
              <small className="guia-launch-note">
                <Icon name="check" size={13} /> Fontes consultadas verificáveis em cada
                resposta
              </small>
            </div>
            <div className="progress-card">
              <div className="progress-head">
                <div>
                  <span className="section-kicker">Seu progresso</span>
                  <strong>{progress}% concluído</strong>
                </div>
                <span>
                  {completed.length}/{protocols.length}
                </span>
              </div>
              <div className="progress-track">
                <span style={{ width: `${progress}%` }} />
              </div>
              <p>
                {currentUser
                  ? `Salvo na conta de ${currentUser.name.trim().split(/\s+/)[0]}.`
                  : "Entre na sua conta para salvar seu progresso."}
              </p>
              <div className="progress-card-actions">
                <button className="complete-button" onClick={openProgress}>
                  <Icon name="chart" size={16} /> Ver minha página
                </button>
                <button className="text-button" onClick={goToWorkspace}>
                  Estudar agora <Icon name="arrow" size={14} />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>
      <section className="safety-section" id="seguranca">
        <div className="safety-icon">
          <Icon name="emergency" size={25} />
        </div>
        <div>
          <span className="section-kicker">Importante</span>
          <h2>O GuIA Vital é educativo.</h2>
          <p>
            Ele não faz diagnóstico, não prescreve medicamentos e não substitui o SAMU, o
            Corpo de Bombeiros ou profissionais de saúde. Em uma emergência, acione o
            serviço oficial.
          </p>
        </div>
        <a href="#workspace">
          Ver protocolos <Icon name="arrow" size={16} />
        </a>
      </section>
    </main>
  );

  return (
    <div className="app-shell" id="top">
      <header className="site-header">
        <div className="header-inner">
          <Brand onClick={goHome} />
          <nav className="main-nav" aria-label="Navegação principal">
            <a href="#como-funciona" onClick={goHome}>
              Como funciona
            </a>
            <a href="#protocolos" onClick={goHome}>
              Protocolos
            </a>
            <button type="button" onClick={() => openQuiz()}>
              Quiz
            </button>
            <button type="button" onClick={openSources}>
              Fontes
            </button>
            <button type="button" onClick={openProgress}>
              Meu progresso
            </button>
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="header-theme-btn"
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              aria-label={theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
              aria-pressed={theme === "dark"}
              title={theme === "dark" ? "Modo claro" : "Modo escuro"}
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
            </button>
            <button className="header-progress" onClick={openProgress}>
              <Icon name="chart" size={15} /> Progresso
            </button>
            {currentUser ? (
              <button
                type="button"
                className="header-account"
                onClick={openProgress}
                title={`Conta conectada: ${currentUser.email}`}
                aria-label={`Abrir progresso da conta de ${currentUser.name}`}
              >
                <span className="header-account-avatar">
                  {currentUser.name.trim().charAt(0).toUpperCase()}
                </span>
                <span className="header-account-name">
                  {currentUser.name.trim().split(/\s+/)[0]}
                </span>
              </button>
            ) : (
              <button
                type="button"
                className="header-auth-btn"
                onClick={() => openAuth("login")}
              >
                <Icon name="user" size={15} /> Entrar
              </button>
            )}
            <button className="header-help" onClick={goToWorkspace}>
              <span className="pulse" /> Preciso de ajuda
            </button>
            <button
              type="button"
              className="header-menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <Icon name="menu" size={20} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu">
          <div
            className="mobile-menu-backdrop"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            className="mobile-menu-drawer"
            id="mobile-navigation"
            aria-label="Menu mobile"
          >
            <div className="mobile-menu-head">
              <Brand onClick={() => setMenuOpen(false)} />
              <button
                type="button"
                className="mobile-menu-close"
                onClick={() => setMenuOpen(false)}
                aria-label="Fechar menu"
              >
                <Icon name="close" size={20} />
              </button>
            </div>
            <div className="mobile-menu-links">
              <a href="#como-funciona" onClick={() => { setMenuOpen(false); goHome(); }}>
                Como funciona
              </a>
              <a href="#protocolos" onClick={() => { setMenuOpen(false); goHome(); }}>
                Protocolos
              </a>
              <button type="button" onClick={() => { setMenuOpen(false); openQuiz(); }}>
                Quiz
              </button>
              <button type="button" onClick={() => { setMenuOpen(false); openSources(); }}>
                Fontes
              </button>
              <button type="button" onClick={() => { setMenuOpen(false); openProgress(); }}>
                Meu progresso
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openAuth("login");
                }}
              >
                {currentUser ? "Minha conta" : "Entrar"}
              </button>
            </div>
          </nav>
        </div>
      )}

      {view === "auth" ? (
        <AuthPage
          mode={authMode}
          onModeChange={setAuthMode}
          onAuthSuccess={handleAuthSuccess}
          onBack={goHome}
        />
      ) : view === "sources" ? (
        <SourcesPage
          onBack={goHome}
          onOpenQuiz={() => openQuiz()}
          onOpenChat={() => setChatOpen(true)}
        />
      ) : view === "progress" ? (
        <ProgressPage
          currentUser={currentUser}
          completed={completed}
          contact={contact}
          onContactChange={(value) => {
            setContact(value);
            setContactError("");
          }}
          onSaveContact={saveContact}
          onStudy={goToQuiz}
          onBack={goHome}
          onOpenAuth={openAuth}
          onLogout={handleLogout}
          contactError={contactError}
        />
      ) : view === "quiz" ? (
        <QuizPage
          key={selected.id}
          protocol={selected}
          isCompleted={completed.includes(selected.id)}
          isLoggedIn={Boolean(currentUser)}
          onMarkComplete={() => markComplete(selected.id)}
          onSelectTopic={openQuiz}
          onOpenSources={openSources}
          onAskAI={openChatWithPrompt}
          onBack={goHome}
        />
      ) : (
        homeContent
      )}

      <footer className="site-footer">
        <div>
          <Brand onClick={goHome} />
          <p>Clareza para agir quando importa.</p>
        </div>
        <div className="footer-links">
          <button
            type="button"
            className="footer-link-btn"
            onClick={openSources}
          >
            Fontes e materiais originais
          </button>
          <span>Conteúdo demonstrativo para fins educacionais</span>
        </div>
      </footer>

      <GuiaChat
        open={chatOpen}
        onOpenChange={setChatOpen}
        protocolId={selected.id}
        pendingPrompt={pendingPrompt}
        onPromptConsumed={handlePromptConsumed}
      />

      {toastMessage && (
        <div className="toast" role="status">
          <Icon name="check" size={16} /> {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;