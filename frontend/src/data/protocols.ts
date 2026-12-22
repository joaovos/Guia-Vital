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

const butantan = {
  label:
    "Instituto Butantan — Animais venenosos: serpentes, anfíbios, aranhas, escorpiões, insetos e lacraias (2017)",
  url: "https://publicacoeseducativas.butantan.gov.br/web/animais-venenosos/pages/pdf/animais_venenosos.pdf",
};

const ministryAnimalGuide = {
  label: "Ministério da Saúde — Guia de Animais Peçonhentos do Brasil (2024)",
  url: "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/publicacoes/guia-animais-peconhentos-do-brasil.pdf",
};

const ministryAnimalPage = {
  label: "Ministério da Saúde — Animais peçonhentos",
  url: "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos",
};

const ciatoxPage = {
  label: "Ministério da Saúde — Contatos dos CIATox por estado",
  url: "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/ciatox",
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
    source: "SAMU-SP · MEC/UNIFAP",
    sourceReference: "SAMU-SP (2022), pp. 18–22; MEC/UNIFAP, seção Engasgo",
    references: [
      { ...samuSp, locator: "pp. 18–22 — Engasgo no adulto e na criança" },
      { ...mecUnifap, locator: "seção Engasgo, pp. 8–9" },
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
  {
    id: "animais-peconhentos",
    title: "Animais peçonhentos",
    category: "Animais e ambiente",
    summary: "Primeiros cuidados seguros e prevenção em acidentes com animais peçonhentos.",
    time: "3 min",
    level: "Atenção",
    color: "teal",
    steps: [
      "Mantenha a calma, deixe a pessoa em repouso e mantenha o local seguro.",
      "Eleve o membro afetado quando aplicável e retire anéis, pulseiras ou calçados apertados próximos ao local.",
      "Lave o local com água e sabão, sem atrasar a busca por atendimento.",
      "Não manipule nem tente capturar o animal. Uma foto só deve ser feita se for segura e não atrasar o atendimento.",
      "Procure assistência médica imediatamente; acione o SAMU 192 ou os Bombeiros 193 e consulte o diretório oficial do CIATox do seu estado.",
    ],
    avoid:
      "Não faça torniquete, cortes ou queimaduras; não esprema nem sugue o local; não aplique álcool, café, terra, folhas, fezes ou qualquer substância caseira. Não tente capturar o animal nem confie em identificação definitiva da espécie por fotografia.",
    source: "Instituto Butantan (2017) · Ministério da Saúde (2024)",
    sourceReference:
      "Instituto Butantan (2017), p. 36 e seções educativas gerais; Ministério da Saúde (2024), seção 8, pp. 158 e 163; páginas temáticas do Ministério da Saúde e CIATox (atualizada em 13/06/2025).",
    references: [
      {
        ...butantan,
        locator:
          "2.ª edição revista e ampliada, 40 páginas; introdução p. 4, seções educativas e acidentes p. 36",
      },
      {
        ...ministryAnimalGuide,
        locator: "seção 8, p. 158; item 8.9 Primeiros-socorros, p. 163",
      },
      {
        ...ministryAnimalPage,
        locator: "Orientações institucionais de primeiros cuidados e canais oficiais",
      },
      {
        ...ciatoxPage,
        locator: "Diretório oficial; página atualizada em 13/06/2025",
      },
    ],
    reviewedAt: "Revisão profissional pendente",
    question:
      "Após uma picada de animal peçonhento, qual cuidado inicial é seguro enquanto se busca atendimento?",
    options: [
      "Fazer um torniquete e cortar o local para retirar o veneno.",
      "Espremer ou sugar o ferimento e aplicar café ou terra.",
      "Manter a pessoa em repouso, lavar o local com água e sabão e procurar atendimento.",
      "Esperar para identificar a espécie antes de decidir se deve buscar ajuda.",
    ],
    answer: 2,
    explanation:
      "Mantenha a pessoa em repouso e procure atendimento sem demora. Não faça torniquete, cortes ou sucção nem aplique substâncias caseiras.",
  },
];
