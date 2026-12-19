export type Protocol = {
  id: string;
  title: string;
  category: string;
  summary: string;
  time: string;
  level: "Atenção" | "Orientação";
  color: "coral" | "teal" | "gold" | "blue";
  steps: string[];
  avoid: string;
  source: string;
  reviewedAt: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export const protocols: Protocol[] = [
  {
    id: "engasgo",
    title: "Engasgo",
    category: "Respiração",
    summary: "Orientações iniciais para reconhecer uma obstrução das vias aéreas.",
    time: "3 min",
    level: "Atenção",
    color: "coral",
    steps: [
      "Observe se a pessoa consegue falar, tossir ou respirar e mantenha o ambiente seguro.",
      "Se ela consegue tossir, incentive a tosse e não ofereça água ou comida.",
      "Se não consegue falar ou respirar, peça ajuda e acione o serviço de emergência.",
      "Siga as orientações do atendente do serviço de emergência até a chegada do socorro.",
    ],
    avoid: "Não coloque os dedos na boca da pessoa sem conseguir visualizar o objeto.",
    source: "Guia de Primeiros Socorros MEC/UNIFAP · 2025",
    reviewedAt: "Revisado em 19 dez. 2026",
    question: "Se a pessoa ainda consegue tossir durante um engasgo, qual é a melhor atitude inicial?",
    options: ["Incentivar a tosse e observar", "Oferecer água", "Deitar a pessoa imediatamente", "Colocar a mão na boca"],
    answer: 0,
    explanation: "Quando a pessoa consegue tossir, a tosse pode ajudar a liberar a obstrução. Observe e peça ajuda se o quadro piorar.",
  },
  {
    id: "queimadura",
    title: "Queimadura",
    category: "Pele",
    summary: "Primeiros cuidados para uma queimadura térmica comum.",
    time: "2 min",
    level: "Orientação",
    color: "gold",
    steps: [
      "Afaste a pessoa da fonte de calor e verifique se ainda existe algum risco no local.",
      "Resfrie a área com água corrente em temperatura agradável por alguns minutos.",
      "Retire objetos apertados próximos da região, antes que o inchaço aumente.",
      "Cubra suavemente com um pano limpo e procure atendimento quando houver sinais de gravidade.",
    ],
    avoid: "Não aplique pasta de dente, manteiga, óleo ou gelo diretamente sobre a pele.",
    source: "Guia de Primeiros Socorros MEC/UNIFAP · 2025",
    reviewedAt: "Revisado em 19 dez. 2026",
    question: "O que deve ser evitado em uma queimadura?",
    options: ["Água corrente", "Pano limpo", "Gelo direto na pele", "Afastar a fonte de calor"],
    answer: 2,
    explanation: "Gelo e substâncias caseiras podem lesionar ainda mais a pele. Use apenas as orientações do protocolo.",
  },
  {
    id: "sangramento",
    title: "Sangramento",
    category: "Ferimentos",
    summary: "Como agir diante de um sangramento externo enquanto busca ajuda.",
    time: "2 min",
    level: "Atenção",
    color: "coral",
    steps: [
      "Verifique se o local é seguro e, se possível, proteja suas mãos.",
      "Cubra o ferimento com um pano limpo ou gaze e faça pressão direta contínua.",
      "Peça ajuda e acione a emergência se o sangramento for intenso ou não diminuir.",
      "Não retire um objeto que esteja cravado; aguarde orientação profissional.",
    ],
    avoid: "Não interrompa a pressão para conferir o ferimento a todo momento.",
    source: "Guia de Primeiros Socorros MEC/UNIFAP · 2025",
    reviewedAt: "Revisado em 19 dez. 2026",
    question: "Qual é a ação inicial mais importante em um sangramento externo?",
    options: ["Lavar com álcool", "Fazer pressão direta com material limpo", "Assoprar o ferimento", "Retirar objetos cravados"],
    answer: 1,
    explanation: "A pressão direta e contínua ajuda a controlar o sangramento enquanto o socorro é acionado.",
  },
  {
    id: "convulsao",
    title: "Convulsão",
    category: "Consciência",
    summary: "Como proteger a pessoa durante uma crise convulsiva.",
    time: "3 min",
    level: "Atenção",
    color: "blue",
    steps: [
      "Afaste objetos que possam causar ferimentos e proteja a cabeça com algo macio.",
      "Marque o tempo aproximado da crise e observe a respiração sem conter os movimentos.",
      "Quando os movimentos cessarem, coloque a pessoa de lado se for seguro fazê-lo.",
      "Acione a emergência se for a primeira crise, durar muito tempo ou houver dificuldade para respirar.",
    ],
    avoid: "Não coloque objetos ou os dedos na boca e não tente segurar os movimentos.",
    source: "Guia de Primeiros Socorros MEC/UNIFAP · 2025",
    reviewedAt: "Revisado em 19 dez. 2026",
    question: "Durante uma convulsão, o que deve ser feito?",
    options: ["Colocar uma colher na boca", "Segurar braços e pernas", "Afastar objetos perigosos", "Oferecer água"],
    answer: 2,
    explanation: "A prioridade é reduzir o risco de lesões e observar a duração da crise, sem conter a pessoa.",
  },
  {
    id: "desmaio",
    title: "Desmaio",
    category: "Consciência",
    summary: "Passos iniciais para cuidar de uma pessoa que perdeu a consciência.",
    time: "2 min",
    level: "Orientação",
    color: "teal",
    steps: [
      "Verifique se o ambiente está seguro e observe se a pessoa responde ao chamado.",
      "Peça ajuda e verifique se ela está respirando normalmente.",
      "Se não houver respiração normal, acione imediatamente o serviço de emergência.",
      "Se recuperar a consciência, mantenha a pessoa em repouso e observe sinais de alerta.",
    ],
    avoid: "Não ofereça líquidos, alimentos ou medicamentos enquanto a pessoa estiver inconsciente.",
    source: "Guia de Primeiros Socorros MEC/UNIFAP · 2025",
    reviewedAt: "Revisado em 19 dez. 2026",
    question: "O que deve ser verificado primeiro após um desmaio?",
    options: ["Se a pessoa quer água", "Se o ambiente é seguro e se ela responde", "Se ela pode caminhar", "Se tomou algum remédio"],
    answer: 1,
    explanation: "A segurança da cena e a resposta da pessoa são prioridades antes de qualquer outra conduta.",
  },
];
