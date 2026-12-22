import type { Protocol } from "../data/protocols";
import type { QuizQuestion } from "../data/quizQuestions";

export type ChatSituation = "emergencia" | "estudo";
export type ChatEnvironment = "casa" | "escola";
export type ChatAudience = "adulto" | "crianca" | "bebe";

const SITUATION_LABEL: Record<ChatSituation, string> = {
  emergencia: "Emergência agora",
  estudo: "Estudo / prevenção",
};

const ENVIRONMENT_LABEL: Record<ChatEnvironment, string> = {
  casa: "Casa / dia a dia",
  escola: "Ambiente escolar",
};

const AUDIENCE_LABEL: Record<ChatAudience, string> = {
  adulto: "Adulto",
  crianca: "Criança",
  bebe: "Bebê (< 1 ano)",
};

const letter = (index: number) => String.fromCharCode(65 + index);

export function buildSituationPrompt(
  topic: string,
  context: {
    situation: ChatSituation;
    environment: ChatEnvironment;
    audience: ChatAudience;
  },
): string {
  const header = `[Situação: ${SITUATION_LABEL[context.situation]} · Ambiente: ${ENVIRONMENT_LABEL[context.environment]} · Público: ${AUDIENCE_LABEL[context.audience]}]`;

  if (context.situation === "emergencia") {
    return `${header}\nPreciso de orientação rápida e objetiva para: ${topic}. Separe claramente o que fazer agora, o que evitar e quando acionar 192/193.`;
  }

  return `${header}\nQuero estudar sobre: ${topic}. Explique passo a passo para esse público e ambiente, diferenciando sinais leves e graves.`;
}

export function buildQuizHintPrompt(
  protocol: Protocol,
  question: QuizQuestion,
  questionIndex: number,
  totalQuestions: number,
): string {
  const optionsText = question.options
    .map((opt, idx) => `${letter(idx)}) ${opt}`)
    .join("\n");

  return [
    `[Dica de Quiz · Tema: ${protocol.title} · Questão ${questionIndex + 1}/${totalQuestions}]`,
    `Pergunta: ${question.question}`,
    "Alternativas:",
    optionsText,
    "",
    "Ainda não respondi. Me dê uma dica educativa para eu raciocinar sobre essa situação SEM revelar diretamente qual alternativa é a correta.",
  ].join("\n");
}

export function buildQuizDoubtPrompt(
  protocol: Protocol,
  question: QuizQuestion,
  questionIndex: number,
  totalQuestions: number,
  userAnswerIndex: number,
): string {
  const optionsText = question.options
    .map((opt, idx) => `${letter(idx)}) ${opt}`)
    .join("\n");
  const isCorrect = userAnswerIndex === question.answer;
  const userChoiceText = `${letter(userAnswerIndex)}) ${question.options[userAnswerIndex]}`;
  const rightChoiceText = `${letter(question.answer)}) ${question.options[question.answer]}`;

  return [
    `[Dúvida do Quiz · Tema: ${protocol.title} · Questão ${questionIndex + 1}/${totalQuestions}]`,
    `Pergunta: ${question.question}`,
    "Alternativas:",
    optionsText,
    `Minha resposta: ${userChoiceText} (${isCorrect ? "Acertei" : "Errei"})`,
    `Gabarito correto: ${rightChoiceText}`,
    `Explicação resumida: ${question.explanation}`,
    "",
    isCorrect
      ? `Eu acertei marcando ${letter(userAnswerIndex)}, mas quero entender melhor o porquê e por que as outras alternativas não são adequadas.`
      : `Explique com calma por que ${letter(userAnswerIndex)} está errada e por que ${letter(question.answer)} é a conduta correta.`,
  ].join("\n");
}

export function buildQuizSummaryPrompt(
  protocol: Protocol,
  questions: QuizQuestion[],
  answers: Record<number, number>,
): string {
  const correctCount = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
    0,
  );
  const wrongItems = questions
    .map((q, idx) => ({ q, idx, userAns: answers[idx] }))
    .filter(({ q, userAns }) => userAns !== undefined && userAns !== q.answer);

  if (wrongItems.length === 0) {
    return [
      `[Resultado do Quiz · Tema: ${protocol.title}]`,
      `Acertei ${correctCount} de ${questions.length} questões!`,
      "Faça uma revisão rápida dos pontos-chave desse protocolo para eu fixar ainda melhor, diferenciando situações leves e graves.",
    ].join("\n");
  }

  const details = wrongItems
    .map(({ q, idx, userAns }) =>
      [
        `• Questão ${idx + 1}: ${q.question}`,
        `  Marquei: ${letter(userAns)}) ${q.options[userAns]}`,
        `  Correta: ${letter(q.answer)}) ${q.options[q.answer]}`,
      ].join("\n"),
    )
    .join("\n");

  return [
    `[Revisão de Erros do Quiz · Tema: ${protocol.title}]`,
    `Acertei ${correctCount} de ${questions.length} questões. Errei as seguintes:`,
    details,
    "",
    "Explique de forma clara e organizada o que eu preciso corrigir em cada questão que errei.",
  ].join("\n");
}