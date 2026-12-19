export type ProtocolReference = {
  label: string;
  url: string;
  locator: string;
};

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
  sourceReference: string;
  references: ProtocolReference[];
  reviewedAt: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

const mecUnifap = {
  label: "MEC/UNIFAP — Guia de Primeiros Socorros",
  url: "https://www.gov.br/mec/pt-br/proleei/arquivos/GUIAPRIMEIROSSOCORROSLEEINORTEUNIFAP.pdf",
};

const samuSp = {
  label: "SAMU-192 São Paulo — Manual de Primeiros Socorros para Leigos",
  url: "https://www.prefeitura.sp.gov.br/cidade/secretarias/upload/saude/MANUAL_PRIMEIROS_SOCORROS_PARA_LEIGOS.pdf",
};

const samuCe = {
  label: "SAMU Ceará — Primeiros socorros",
  url: "https://www.samu.ce.gov.br/primeiros-socorros/",
};

const bombeirosGo = {
  label: "Corpo de Bombeiros Militar de Goiás — Cartilha de Primeiros Socorros",
  url: "https://www.bombeiros.go.gov.br/wp-content/uploads/2012/06/cartilha-primeiros-socorros.pdf",
};

const cruzVermelha = {
  label: "Comitê Internacional da Cruz Vermelha — Primeiros socorros",
  url: "https://www.icrc.org/sites/default/files/external/doc/pt/assets/files/other/icrc_007_0870.pdf",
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
    source: "SAMU-SP · MEC/UNIFAP · Cruz Vermelha",
    sourceReference: "SAMU-SP, pp. 18–22; MEC/UNIFAP, seção Engasgo; Cruz Vermelha, seção 6.1.1",
    references: [
      { ...samuSp, locator: "pp. 18–22 — Engasgo no adulto e na criança" },
      { ...mecUnifap, locator: "seção Engasgo, pp. 8–9" },
      { ...cruzVermelha, locator: "seção 6.1.1 — Via aérea: avaliação e controle" },
    ],
    reviewedAt: "Revisão profissional pendente",
    question: "Se a pessoa engasgada ainda consegue tossir e emitir sons, qual é a melhor atitude inicial?",
    options: ["Estimular a tosse e observar se o quadro piora", "Oferecer água imediatamente", "Colocar os dedos na boca para procurar o objeto", "Sacudir a pessoa para tentar desobstruir"],
    answer: 0,
    explanation: "As fontes orientam estimular a tosse quando a pessoa ainda consegue tossir ou emitir sons. Observe continuamente e acione o SAMU 192 se houver piora ou dificuldade para respirar.",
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
      "Resfrie a área com água corrente em temperatura ambiente até aliviar o calor da lesão.",
      "Retire objetos apertados próximos da região, antes que o inchaço aumente, sem remover tecido grudado.",
      "Cubra suavemente com um pano limpo e procure atendimento quando houver sinais de gravidade.",
    ],
    avoid: "Não aplique pasta de dente, manteiga, óleo, borra de café ou gelo diretamente sobre a pele, e não estoure bolhas.",
    source: "SAMU-CE · MEC/UNIFAP · Corpo de Bombeiros de Goiás",
    sourceReference: "SAMU-CE, seção Queimaduras; MEC/UNIFAP, pp. 44–47; CBMGO, seção Queimaduras",
    references: [
      { ...samuCe, locator: "seção Queimaduras" },
      { ...mecUnifap, locator: "pp. 44–47 — Queimaduras" },
      { ...bombeirosGo, locator: "seção Queimaduras" },
    ],
    reviewedAt: "Revisão profissional pendente",
    question: "Qual conduta inicial está de acordo com as fontes para uma queimadura térmica comum?",
    options: ["Resfriar a área com água corrente em temperatura ambiente", "Aplicar gelo diretamente sobre a pele", "Passar pasta de dente ou borra de café", "Estourar as bolhas para liberar o líquido"],
    answer: 0,
    explanation: "As fontes orientam interromper a fonte de calor e resfriar a área com água corrente em temperatura ambiente. Não aplique substâncias caseiras, gelo ou outros produtos, nem estoure bolhas.",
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
      "Cubra o ferimento com pano limpo ou gaze e faça pressão direta contínua.",
      "Se o material ficar encharcado, coloque outro pano por cima sem retirar o primeiro.",
      "Peça ajuda e acione a emergência se o sangramento for intenso ou não diminuir.",
    ],
    avoid: "Não retire objetos cravados e não aplique café, açúcar, álcool ou outras substâncias no ferimento.",
    source: "SAMU-SP · Corpo de Bombeiros de Goiás · MEC/UNIFAP",
    sourceReference: "SAMU-SP, pp. 44–50; CBMGO, seção Hemorragias; MEC/UNIFAP, pp. 9–11",
    references: [
      { ...samuSp, locator: "pp. 44–50 — Sangramento" },
      { ...bombeirosGo, locator: "seção Hemorragias" },
      { ...mecUnifap, locator: "pp. 9–11 — Sangramento" },
    ],
    reviewedAt: "Revisão profissional pendente",
    question: "Se o pano usado na compressão de um sangramento ficar encharcado, o que fazer?",
    options: ["Retirar o pano e lavar o ferimento com álcool", "Colocar outro pano limpo por cima e manter a pressão", "Aplicar café ou açúcar para acelerar a coagulação", "Retirar qualquer objeto cravado no ferimento"],
    answer: 1,
    explanation: "As orientações consultadas indicam manter a compressão e colocar outro material limpo por cima, sem retirar o primeiro. Sangramentos intensos ou persistentes exigem acionamento do SAMU 192.",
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
      "Quando os movimentos cessarem, observe a respiração e coloque a pessoa de lado se for seguro fazê-lo.",
      "Acione a emergência se for a primeira crise, houver crises repetidas, dificuldade para respirar ou demora para recuperar a consciência.",
    ],
    avoid: "Não coloque objetos ou os dedos na boca, não jogue água e não tente segurar os movimentos.",
    source: "SAMU-SP · MEC/UNIFAP · Corpo de Bombeiros de Goiás",
    sourceReference: "SAMU-SP, pp. 11–14; MEC/UNIFAP, pp. 13–14; CBMGO, seção Convulsões",
    references: [
      { ...samuSp, locator: "pp. 11–14 — Convulsão" },
      { ...mecUnifap, locator: "pp. 13–14 — Convulsão e epilepsia" },
      { ...bombeirosGo, locator: "seção Convulsões" },
    ],
    reviewedAt: "Revisão profissional pendente",
    question: "Durante uma crise convulsiva, qual conduta ajuda a proteger a pessoa?",
    options: ["Afastar objetos perigosos e proteger a cabeça", "Segurar braços e pernas para parar os movimentos", "Colocar uma colher ou os dedos na boca", "Jogar água no rosto para ela acordar"],
    answer: 0,
    explanation: "A prioridade é reduzir o risco de lesões: afaste objetos perigosos e proteja a cabeça. Não contenha os movimentos e não coloque nada na boca da pessoa.",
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
      "Se estiver respirando, mantenha-a deitada e de lado quando for seguro fazê-lo; não ofereça nada pela boca enquanto estiver inconsciente.",
      "Se não houver respiração normal ou se a consciência não retornar, acione imediatamente o SAMU 192.",
    ],
    avoid: "Não sacuda a pessoa, não jogue água, não coloque nada na boca e não ofereça líquidos enquanto estiver inconsciente.",
    source: "SAMU-SP · MEC/UNIFAP · Corpo de Bombeiros de Goiás",
    sourceReference: "SAMU-SP, pp. 15–18; MEC/UNIFAP, orientação sobre inconsciência; CBMGO, seção Desmaio",
    references: [
      { ...samuSp, locator: "pp. 15–18 — Desmaio ou mal súbito" },
      { ...mecUnifap, locator: "orientações sobre inconsciência e acionamento do SAMU" },
      { ...bombeirosGo, locator: "seção Desmaio" },
    ],
    reviewedAt: "Revisão profissional pendente",
    question: "Após um desmaio, qual verificação deve ser priorizada?",
    options: ["Se a pessoa quer beber água", "Se ela está respirando normalmente", "Se ela consegue caminhar sozinha", "Se tomou algum medicamento recentemente"],
    answer: 1,
    explanation: "As orientações priorizam verificar a respiração. Se a pessoa não respirar normalmente ou não recuperar a consciência, acione o SAMU 192 e siga as instruções do atendente.",
  },
];
