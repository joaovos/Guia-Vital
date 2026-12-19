import { useEffect, useMemo, useState, type ReactNode } from "react";
import { protocols, type Protocol } from "./data/protocols";

type Mode = "emergency" | "study";

type IconName = "arrow" | "book" | "brain" | "check" | "chevron" | "clock" | "emergency" | "headset" | "mic" | "pause" | "play" | "stop" | "volume";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16" /><path d="M8 7h8" /><path d="M8 11h7" /></>,
    brain: <><path d="M9.5 4.5a3 3 0 0 0-5.2 2.1A3.3 3.3 0 0 0 5 13a3.1 3.1 0 0 0 3.8 4.8A3.2 3.2 0 0 0 15 18a3 3 0 0 0 4-4.8 3.3 3.3 0 0 0 .7-6.4A3 3 0 0 0 14.5 4.5 3.2 3.2 0 0 0 9.5 4.5Z" /><path d="M12 5v14M8.5 8.5h2M13.5 15.5h2" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    emergency: <><path d="M12 3 4.5 6v5.5c0 4.4 3 7.8 7.5 9.5 4.5-1.7 7.5-5.1 7.5-9.5V6z" /><path d="M12 8v5" /><path d="M12 16.5h.01" /></>,
    headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><path d="M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1z" /><path d="M17 19c-.8 1.2-2.1 2-3.5 2H12" /></>,
    mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" /></>,
    pause: <><path d="M8 5v14M16 5v14" /></>,
    play: <path d="m9 5 10 7-10 7z" fill="currentColor" stroke="none" />,
    stop: <rect x="6" y="6" width="12" height="12" rx="1" />,
    volume: <><path d="M4 10v4h3l4 3V7l-4 3z" /><path d="M15 9.5a4 4 0 0 1 0 5M17.5 7a7.5 7.5 0 0 1 0 10" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function Brand() {
  return <a className="brand" href="#top" aria-label="GuIA Vital, início"><span className="brand-mark">G</span><span>Gu<span className="brand-ia">IA</span> Vital</span></a>;
}

function ProtocolCard({ protocol, onSelect }: { protocol: Protocol; onSelect: (protocol: Protocol) => void }) {
  return (
    <button className="protocol-card" onClick={() => onSelect(protocol)}>
      <span className={`protocol-icon ${protocol.color}`}><Icon name={protocol.id === "engasgo" ? "emergency" : protocol.id === "convulsao" ? "brain" : "headset"} size={23} /></span>
      <span className="protocol-copy"><strong>{protocol.title}</strong><small>{protocol.summary}</small><em><Icon name="clock" size={14} /> {protocol.time}</em></span>
      <Icon name="chevron" size={18} />
    </button>
  );
}

function VoiceControls({ protocol }: { protocol: Protocol }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  const speak = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const text = `Protocolo de ${protocol.title}. ${protocol.steps.map((step, index) => `Passo ${index + 1}: ${step}`).join(" ")}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-BR";
    utterance.rate = 0.92;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const pause = () => {
    if (!supported) return;
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    else window.speechSynthesis.pause();
  };

  const stop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return <div className="voice-box"><div className="voice-heading"><span className="voice-dot"><Icon name="volume" size={16} /></span><span><strong>Ouvir instruções</strong><small>{supported ? "Áudio em português brasileiro" : "Voz não disponível neste navegador"}</small></span></div><div className="voice-actions"><button className="voice-btn primary" onClick={speak} disabled={!supported}><Icon name={speaking ? "volume" : "play"} size={15} /> {speaking ? "Reproduzindo" : "Iniciar"}</button><button className="voice-btn" onClick={pause} disabled={!supported}><Icon name="pause" size={15} /> Pausar</button><button className="voice-btn" onClick={stop} disabled={!supported}><Icon name="stop" size={15} /> Parar</button></div></div>;
}

function App() {
  const [mode, setMode] = useState<Mode>("emergency");
  const [selected, setSelected] = useState<Protocol>(protocols[0]);
  const [chatMessage, setChatMessage] = useState("");
  const [chatReply, setChatReply] = useState("Olá! Sou a guIA. Posso explicar um passo dos protocolos disponíveis ou ajudar você a estudar.");
  const [completed, setCompleted] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("guiavital-progress") || "[]"); } catch { return []; }
  });
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  useEffect(() => { localStorage.setItem("guiavital-progress", JSON.stringify(completed)); }, [completed]);
  useEffect(() => { setQuizAnswer(null); }, [selected.id, mode]);

  const progress = Math.round((completed.length / protocols.length) * 100);
  const activeIndex = useMemo(() => protocols.findIndex((item) => item.id === selected.id), [selected.id]);

  const selectMode = (next: Mode) => {
    setMode(next);
    document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const askGuia = () => {
    const normalized = chatMessage.trim().toLowerCase();
    if (!normalized) return;
    const match = protocols.find((protocol) => normalized.includes(protocol.title.toLowerCase()));
    if (match) {
      setSelected(match);
      setChatReply(`Encontrei o protocolo de ${match.title}. Posso explicar cada passo, mas não faço diagnóstico e não substituo o atendimento de emergência.`);
    } else {
      setChatReply("Posso ajudar com engasgo, queimadura, sangramento, convulsão ou desmaio. Para uma emergência real, ligue para o SAMU pelo 192.");
    }
    setChatMessage("");
  };

  const markComplete = () => {
    if (!completed.includes(selected.id)) setCompleted([...completed, selected.id]);
  };

  return <div className="app-shell" id="top">
    <header className="site-header"><div className="header-inner"><Brand /><nav className="main-nav" aria-label="Navegação principal"><a href="#como-funciona">Como funciona</a><a href="#protocolos">Protocolos</a><a href="#seguranca">Segurança</a></nav><button className="header-help" onClick={() => selectMode("emergency")}><span className="pulse" /> Preciso de ajuda</button></div></header>

    <main>
      <section className="hero"><div className="hero-inner"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> Conteúdo educativo revisado</div><h1>Clareza para agir<br /><span>quando importa.</span></h1><p>Um guia inteligente de primeiros socorros para aprender com calma e encontrar orientações objetivas quando você mais precisa.</p><div className="hero-actions"><button className="cta cta-coral" onClick={() => selectMode("emergency")}><Icon name="emergency" size={20} /> Acessar emergência <Icon name="arrow" size={18} /></button><button className="cta cta-quiet" onClick={() => selectMode("study")}><Icon name="book" size={19} /> Quero estudar</button></div><div className="trust-row"><span><Icon name="check" size={16} /> Protocolos organizados</span><span><Icon name="check" size={16} /> Linguagem simples</span><span><Icon name="check" size={16} /> Sem diagnóstico</span></div></div><div className="hero-panel"><div className="hero-panel-top"><span className="status-badge"><span /> guIA ativa</span><span className="panel-label">modo guiado</span></div><div className="hero-orbit"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="hero-heart"><Icon name="headset" size={35} /><span>guIA</span></div><span className="float-chip chip-one"><Icon name="volume" size={15} /> voz</span><span className="float-chip chip-two"><Icon name="check" size={15} /> seguro</span></div><div className="hero-panel-bottom"><span>Seu próximo passo</span><strong>Escolha uma situação para começar</strong></div></div></div></section>

      <section className="quick-strip" id="como-funciona"><div className="quick-inner"><div className="quick-intro"><span className="mini-mark"><Icon name="brain" size={18} /></span><div><strong>Como o GuIA Vital ajuda</strong><small>Informação certa, no momento certo.</small></div></div><div className="quick-item"><span className="number">01</span><div><strong>Escolha o modo</strong><small>Emergência ou estudo</small></div></div><div className="quick-item"><span className="number">02</span><div><strong>Leia ou ouça</strong><small>Passos curtos e claros</small></div></div><div className="quick-item"><span className="number">03</span><div><strong>Aprenda sempre</strong><small>Treine antes de precisar</small></div></div></div></section>

      <section className="workspace-section" id="workspace"><div className="section-heading"><div><span className="section-kicker">Central de orientação</span><h2>Por onde você quer começar?</h2></div><div className="mode-tabs"><button className={mode === "emergency" ? "active" : ""} onClick={() => setMode("emergency")}><Icon name="emergency" size={16} /> Emergência</button><button className={mode === "study" ? "active" : ""} onClick={() => setMode("study")}><Icon name="book" size={16} /> Estudar</button></div></div><div className="workspace-grid"><div className="protocols-area"><div className="area-heading"><div><h3>{mode === "emergency" ? "Selecione uma situação" : "Treine um tema"}</h3><p>{mode === "emergency" ? "Orientações iniciais organizadas para uma leitura rápida." : "Aprenda no seu ritmo e marque os temas que você já revisou."}</p></div><span className="result-count">{protocols.length} temas</span></div><div className="protocol-grid" id="protocolos">{protocols.map((protocol) => <ProtocolCard protocol={protocol} onSelect={setSelected} key={protocol.id} />)}</div><div className="selected-protocol"><div className="selected-top"><div><span className="selected-label">{mode === "emergency" ? "Protocolo selecionado" : "Tema de estudo"}</span><h3>{selected.title}</h3><p>{selected.summary}</p></div><span className={`level-badge ${selected.color}`}><span /> {selected.level}</span></div><div className="steps-list">{selected.steps.map((step, index) => <div className="step-row" key={step}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></div>)}</div><div className="avoid-callout"><Icon name="emergency" size={19} /><div><strong>Evite</strong><p>{selected.avoid}</p></div></div><VoiceControls protocol={selected} /><div className="source-line"><Icon name="check" size={14} /> {selected.source} · {selected.reviewedAt}</div></div></div><aside className="side-column"><div className="samu-card"><div className="samu-top"><span className="samu-icon"><Icon name="headset" size={20} /></span><span className="urgent-label">Em uma emergência real</span></div><h3>Fale com quem pode ajudar.</h3><p>O GuIA Vital orienta, mas não substitui uma equipe de emergência.</p><a className="samu-button" href="tel:192"><span>Ligar para o SAMU</span><strong>192 <Icon name="arrow" size={17} /></strong></a><small>Você confirmará a chamada no telefone.</small></div><div className="guia-card"><div className="guia-avatar"><span>G</span></div><div className="guia-card-head"><div><span className="section-kicker">Assistente guIA</span><h3>Quer perguntar algo?</h3></div><span className="online-dot" title="guIA pronta" /></div><p className="guia-reply">{chatReply}</p><div className="chat-input"><input aria-label="Pergunte à guIA" placeholder="Ex.: como estudar engasgo?" value={chatMessage} onChange={(event) => setChatMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") askGuia(); }} /><button onClick={askGuia} aria-label="Enviar pergunta"><Icon name="arrow" size={17} /></button></div><small className="chat-note"><Icon name="check" size={13} /> Respostas limitadas aos protocolos</small></div>{mode === "study" && <div className="progress-card"><div className="progress-head"><div><span className="section-kicker">Seu progresso</span><strong>{progress}% concluído</strong></div><span>{completed.length}/{protocols.length}</span></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><p>Marque cada tema após revisar o conteúdo.</p><button className="complete-button" onClick={markComplete}><Icon name="check" size={16} /> {completed.includes(selected.id) ? "Tema concluído" : "Marcar como concluído"}</button></div>}</aside></div></section>

      <section className="study-banner"><div className="study-banner-copy"><span className="section-kicker">Aprendizado que fica</span><h2>Treine agora para se sentir mais preparado depois.</h2><p>Conhecimento não substitui o socorro profissional, mas pode ajudar você a manter a calma e tomar as primeiras atitudes com mais segurança.</p><button className="cta cta-dark" onClick={() => selectMode("study")}>Conhecer o modo estudo <Icon name="arrow" size={18} /></button></div><div className="study-stat"><div className="stat-ring"><strong>{completed.length}</strong><span>de {protocols.length}</span></div><p>temas revisados<br /><strong>por você</strong></p></div></section>

      <section className="safety-section" id="seguranca"><div className="safety-icon"><Icon name="emergency" size={25} /></div><div><span className="section-kicker">Importante</span><h2>O GuIA Vital é educativo.</h2><p>Ele não faz diagnóstico, não prescreve medicamentos e não substitui o SAMU, o Corpo de Bombeiros ou profissionais de saúde. Em uma emergência, acione o serviço oficial.</p></div><a href="#workspace">Ver protocolos <Icon name="arrow" size={16} /></a></section>
    </main>
    <footer className="site-footer"><div><Brand /><p>Clareza para agir quando importa.</p></div><div className="footer-links"><span>GuIA Vital · versão inicial</span><span>Conteúdo demonstrativo para fins educacionais</span></div></footer>
  </div>;
}

export default App;
