import type { Protocol } from "./protocols";

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  source?: string;
  locator?: string;
  reviewedAt?: string;
};

const QUIZ_BANK: Record<string, QuizQuestion[]> = {
  engasgo: [
    {
      question:
        "Diante de um adulto engasgado que ainda consegue tossir com força e emitir sons (obstrução leve), qual é a atitude correta?",
      options: [
        "Bater com força nas costas para apressar a saída do alimento.",
        "Incentivar a pessoa a continuar tossindo e observar de perto sem interferir na tosse.",
        "Oferecer água imediatamente para ajudar a descer o objeto.",
        "Colocar o dedo na garganta para tentar localizar o alimento.",
      ],
      answer: 1,
      explanation:
        "A tosse forte é o mecanismo mais eficaz para desobstruir as vias aéreas. Não se deve oferecer líquidos nem bater nas costas enquanto a pessoa tosse efetivamente.",
    },
    {
      question:
        "Qual é a conduta inicial para um bebê menor de 1 ano consciente com engasgo grave (sem chorar, tossir ou respirar)?",
      options: [
        "Apoiar o bebê de bruços no antebraço, com a cabeça mais baixa que o tronco, alternando 5 pancadas firmes entre as escápulas e 5 compressões torácicas.",
        "Aplicar compressões abdominais fortes logo acima do umbigo.",
        "Chacoalhar o bebê para tentar deslocar o objeto.",
        "Colocar o bebê deitado de barriga para cima e oferecer leite ou água.",
      ],
      answer: 0,
      explanation:
        "Em bebês menores de 1 ano não se realizam compressões abdominais pelo risco de lesão interna. Alternam-se 5 pancadas nas costas e 5 compressões no centro do peito com dois dedos.",
    },
    {
      question:
        "Por que não se deve fazer varredura às cegas com o dedo dentro da boca de uma pessoa engasgada?",
      options: [
        "Porque a boca costuma se fechar automaticamente antes do socorro.",
        "Porque atrasa a ligação para o Corpo de Bombeiros em qualquer caso.",
        "Porque pode empurrar o objeto mais para dentro e piorar a obstrução ou causar ferimentos.",
        "Porque impede a vítima de voltar a enxergar normalmente.",
      ],
      answer: 2,
      explanation:
        "Só se retira um objeto da boca quando ele está claramente visível e fácil de alcançar. Às cegas, o risco de empurrá-lo ainda mais fundo é alto.",
    },
    {
      question:
        "Em uma gestante ou pessoa em que não seja possível envolver o abdômen durante um engasgo grave consciente, o que deve ser adaptado?",
      options: [
        "Não fazer compressões e apenas aguardar a chegada da ambulância.",
        "Substituir as compressões abdominais por compressões torácicas no centro do peito.",
        "Colocar a vítima de pé apoiada na parede e pressionar os ombros para baixo.",
        "Pedir para a vítima beber água morna devagar.",
      ],
      answer: 1,
      explanation:
        "Em gestantes ou pessoas com abdômen muito amplo, aplicam-se compressões no tórax (sobre o esterno) em vez de no abdômen.",
    },
    {
      question:
        "Se a vítima de engasgo perder a consciência e parar de respirar normalmente, qual deve ser a ação imediata?",
      options: [
        "Aguardar alguns minutos para ver se ela acorda sozinha.",
        "Manter a vítima sentada e inclinada para frente.",
        "Dar tapas no rosto e aplicar álcool no pulso.",
        "Deitar a vítima em superfície rígida, acionar o SAMU (192) e iniciar RCP imediatamente.",
      ],
      answer: 3,
      explanation:
        "Quando há perda de consciência sem respiração normal, trata-se de uma emergência grave: é necessário acionar o 192 e iniciar compressões torácicas (RCP), checando a boca apenas se o objeto estiver visível.",
    },
  ],

  queimadura: [
    {
      question:
        "Qual é o primeiro cuidado imediato diante de uma queimadura térmica leve ou moderada na pele?",
      options: [
        "Aplicar gelo diretamente sobre a região queimada.",
        "Passar pomada caseira antes mesmo de lavar.",
        "Resfriar o local com água corrente limpa em temperatura ambiente por alguns minutos.",
        "Cobrir com algodão seco bem apertado.",
      ],
      answer: 2,
      explanation:
        "Água corrente em temperatura ambiente ajuda a reduzir o calor e a dor sem agravar a lesão. Gelo pode causar nova queimadura pelo frio e algodão gruda no ferimento.",
    },
    {
      question:
        "Quais produtos NÃO devem ser passados sobre uma queimadura?",
      options: [
        "Pasta de dente, manteiga, pó de café ou receitas caseiras.",
        "Água corrente limpa em temperatura ambiente.",
        "Pano limpo e levemente umedecido para proteger durante o transporte.",
        "Proteção leve com gaze estéril sem apertar.",
      ],
      answer: 0,
      explanation:
        "Substâncias caseiras retêm calor na pele, aumentam o risco de infecção e dificultam a avaliação e limpeza médica posterior.",
    },
    {
      question:
        "O que deve ser feito caso apareçam bolhas intactas após uma queimadura?",
      options: [
        "Estourar todas imediatamente para aliviar o inchaço.",
        "Furar com agulha esterilizada e aplicar álcool.",
        "Esfregar com sabonete para remover a pele solta.",
        "Não estourar as bolhas, pois funcionam como barreira natural contra infecções.",
      ],
      answer: 3,
      explanation:
        "A pele íntegra da bolha protege a área lesionada contra contaminações. Estourá-la aumenta a dor e o risco de infecção.",
    },
    {
      question:
        "Se houver roupa ou tecido grudado na área queimada, qual é a conduta correta?",
      options: [
        "Puxar rapidamente para deixar a pele livre.",
        "Não puxar o tecido grudado; resfriar a região ao redor com cuidado e buscar atendimento.",
        "Cortar a pele ao redor do tecido com tesoura comum.",
        "Cobrir com fita adesiva para imobilizar.",
      ],
      answer: 1,
      explanation:
        "Puxar tecidos aderidos arranca camadas da pele e piora muito a lesão e o sangramento. A remoção correta deve ser feita pela equipe de saúde.",
    },
    {
      question:
        "Em qual situação é indispensável acionar imediatamente o socorro (192 ou 193) ou buscar atendimento de emergência?",
      options: [
        "Apenas quando o ferimento for na perna.",
        "Somente se a pessoa estiver com febre no dia seguinte.",
        "Quando a queimadura for extensa, profunda, elétrica/química ou atingir rosto, mãos, pés, genitais ou vias aéreas.",
        "Apenas se aparecer vermelhidão leve após exposição rápida ao sol.",
      ],
      answer: 2,
      explanation:
        "Queimaduras extensas, profundas, por eletricidade ou produtos químicos e em áreas críticas apresentam maior risco de complicações e exigem avaliação urgente.",
    },
  ],

  sangramento: [
    {
      question:
        "Qual é a primeira atitude para conter um sangramento externo ativo em um corte no braço ou perna?",
      options: [
        "Lavar com álcool e deixar secar naturalmente.",
        "Aplicar pressão direta e firme sobre o ferimento com gaze ou pano limpo.",
        "Deixar o ferimento descoberto para observar o fluxo.",
        "Passar pó de café ou farinha sobre o local.",
      ],
      answer: 1,
      explanation:
        "A pressão direta e contínua sobre o ferimento com material limpo é a medida inicial mais eficaz para reduzir e conter o sangramento.",
    },
    {
      question:
        "Se o primeiro pano ou gaze ficar totalmente encharcado de sangue, o que você deve fazer?",
      options: [
        "Não retirar o primeiro pano; colocar outro pano limpo por cima e manter a pressão firme.",
        "Arrancar o pano encharcado e deixar a ferida respirar por 5 minutos.",
        "Parar de pressionar até a ambulância chegar.",
        "Substituir o pano por algodão solto diretamente no corte.",
      ],
      answer: 0,
      explanation:
        "Remover o pano inicial pode desfazer o início da coagulação e reabrir o sangramento. Adicione novas camadas limpas por cima mantendo a pressão.",
    },
    {
      question:
        "Como quem presta socorro deve se proteger ao atender uma pessoa com sangramento?",
      options: [
        "Não há necessidade de proteção quando se conhece a pessoa.",
        "Apenas pedir para a vítima não falar.",
        "Usar óleo corporal nas mãos antes de pressionar.",
        "Usar luvas descartáveis ou outra barreira limpa, sempre que possível, para evitar contato direto com sangue.",
      ],
      answer: 3,
      explanation:
        "Usar barreira de proteção reduz o risco de contaminação para quem presta socorro e para a própria vítima.",
    },
    {
      question:
        "Se o sangramento for intenso e a pessoa apresentar palidez, suor frio, tontura ou sonolência, qual é a conduta correta?",
      options: [
        "Oferecer bastante água gelada para acordar.",
        "Pedir para a pessoa caminhar devagar até ficar mais calma.",
        "Acionar o SAMU (192) imediatamente, manter a pessoa deitada/aquecida e sustentar a pressão no ferimento.",
        "Retirar toda a compressão para checar a cor da pele.",
      ],
      answer: 2,
      explanation:
        "Esses sinais indicam possível choque ou perda importante de sangue. O socorro profissional imediato é essencial enquanto a compressão é mantida.",
    },
    {
      question:
        "Quando há um objeto encravado no ferimento acompanhado de sangramento, o que NÃO se deve fazer?",
      options: [
        "Puxar o objeto rapidamente para fora.",
        "Não retirar o objeto; estabilizá-lo no local e aplicar pressão cuidadosa ao redor, aguardando socorro.",
        "Empurrar o objeto para dentro para tampar o sangramento.",
        "Girar o objeto para aliviar a dor da pessoa.",
      ],
      answer: 1,
      explanation:
        "O próprio objeto pode estar contendo parcialmente vasos sanguíneos internos; removê-lo sem suporte hospitalar pode desencadear hemorragia grave.",
    },
  ],

  convulsao: [
    {
      question:
        "Durante os movimentos involuntários de uma crise convulsiva, qual é a principal conduta de segurança?",
      options: [
        "Proteger a cabeça da pessoa, afastar objetos perigosos ao redor e cronometrar a crise.",
        "Segurar braços e pernas com força para interromper os tremores.",
        "Oferecer água imediatamente para acalmar.",
        "Colocar uma colher ou pano entre os dentes.",
      ],
      answer: 0,
      explanation:
        "O objetivo durante a crise é evitar traumatismos secundários (principalmente na cabeça) e registrar a duração para informar ao socorro.",
    },
    {
      question:
        "Por que NÃO se deve colocar objetos, panos ou a mão dentro da boca de quem está convulsionando?",
      options: [
        "Porque a pessoa pode ficar com sede.",
        "Porque o objeto impede a cronometragem.",
        "Porque a pessoa não engole a língua, e objetos podem quebrar dentes, obstruir a respiração ou machucar quem socorre.",
        "Porque acelera demais a recuperação da consciência.",
      ],
      answer: 2,
      explanation:
        "Inserir objetos na boca causa lesões dentárias, engasgos e mordidas graves. A língua não é engolida durante uma convulsão.",
    },
    {
      question:
        "Deve-se tentar imobilizar os braços e pernas da pessoa para fazer a crise parar mais rápido?",
      options: [
        "Sim, para encerrar a crise em poucos segundos.",
        "Sim, desde que segure apenas os pulsos.",
        "Sim, colocando peso sobre o tórax.",
        "Não; conter os movimentos à força pode causar lesões musculares ou fraturas.",
      ],
      answer: 3,
      explanation:
        "A contenção física não interrompe a atividade elétrica cerebral da crise e pode machucar tanto a vítima quanto quem presta ajuda.",
    },
    {
      question:
        "Após o término dos tremores, se a pessoa estiver respirando normalmente mas sonolenta ou inconsciente, qual é a melhor posição?",
      options: [
        "Deixá-la de barriga para cima sem apoio lateral.",
        "Colocá-la delicadamente de lado (posição lateral de segurança) para manter as vias aéreas livres.",
        "Sentá-la rapidamente para caminhar.",
        "Oferecer alimentos doces assim que parar de tremer.",
      ],
      answer: 1,
      explanation:
        "A posição lateral de segurança facilita o escoamento de saliva ou vômito e ajuda a evitar obstrução das vias aéreas enquanto a consciência retorna.",
    },
    {
      question:
        "Em qual destas situações deve-se acionar imediatamente o SAMU (192)?",
      options: [
        "Somente se a crise acontecer durante o dia.",
        "Apenas se a pessoa não quiser beber água depois.",
        "Se durar mais de 5 minutos, repetir sem recuperação, for a primeira crise, em gestante, ou houver lesão ou dificuldade para respirar.",
        "Nunca, porque toda convulsão passa sozinha sem precisar de avaliação.",
      ],
      answer: 2,
      explanation:
        "Crises prolongadas (acima de 5 minutos), repetidas ou acompanhadas de fatores de risco exigem atendimento médico urgente.",
    },
  ],

  desmaio: [
    {
      question:
        "Ao encontrar uma pessoa que desmaiou, está respirando normalmente e não há sinais de queda com trauma grave, qual é a conduta inicial adequada?",
      options: [
        "Colocar a pessoa sentada em uma cadeira e balançar seus ombros até acordar.",
        "Manter a pessoa de pé apoiada na parede para estimular a circulação.",
        "Deitá-la de costas em local seguro e arejado, afrouxar roupas apertadas e elevar as pernas cerca de 30 cm.",
        "Cobrir o rosto da pessoa com um pano úmido bem frio e aguardar em silêncio.",
      ],
      answer: 2,
      explanation:
        "Deitar a pessoa em local ventilado e elevar as pernas (quando não há trauma) facilita o retorno do sangue ao cérebro e reduz o risco de novas quedas.",
    },
    {
      question:
        "O que NÃO se deve fazer diante de alguém inconsciente ou ainda sonolento logo após um desmaio?",
      options: [
        "Oferecer água, alimentos ou medicamentos, dar tapas no rosto ou colocar álcool para cheirar.",
        "Afrouxar gravatas, golas, cintos ou outras peças de roupa que estejam apertadas.",
        "Afastar curiosos para melhorar a ventilação e observar se a respiração continua normal.",
        "Monitorar o tempo até que a pessoa recupere totalmente a consciência.",
      ],
      answer: 0,
      explanation:
        "Enquanto estiver inconsciente ou sonolenta, a pessoa pode engasgar com líquidos ou alimentos. Tapas no rosto, água jogada no rosto ou álcool não ajudam na recuperação e podem agravar o quadro.",
    },
    {
      question:
        "Quando uma pessoa começa a sentir sinais de pré-desmaio (tontura, vista escurecida, suor frio e fraqueza), qual é a medida preventiva imediata?",
      options: [
        "Pedir para que caminhe rapidamente até um lugar com sombra.",
        "Indicar que tome um café forte ou bebida energética em pé.",
        "Solicitar que faça respirações muito rápidas e profundas com os braços erguidos.",
        "Ajudá-la a sentar ou deitar imediatamente em local seguro para evitar queda e lesão na cabeça.",
      ],
      answer: 3,
      explanation:
        "A principal complicação imediata do desmaio costuma ser o traumatismo pela queda. Deitar (ou sentar com a cabeça entre os joelhos) em local seguro previne ferimentos.",
    },
    {
      question:
        "Se a pessoa desmaiada estiver inconsciente, respirando normalmente e sem suspeita de lesão na coluna, mas apresentar risco de vômito ou salivação intensa, como posicioná-la?",
      options: [
        "De barriga para cima, mantendo o queixo encostado no peito.",
        "Delicadamente de lado (posição lateral de segurança) para manter as vias aéreas livres.",
        "Sentada e inclinada totalmente para trás.",
        "De barriga para baixo com um travesseiro grosso sob o abdômen.",
      ],
      answer: 1,
      explanation:
        "A posição lateral de segurança facilita o escoamento de saliva ou vômito e ajuda a evitar obstrução das vias aéreas ou aspiração enquanto a consciência retorna.",
    },
    {
      question:
        "Em qual situação após um desmaio é indispensável acionar imediatamente o SAMU (192)?",
      options: [
        "Apenas quando a pessoa sentir sede depois de acordar.",
        "Somente se o episódio ocorrer dentro de uma escola ou empresa.",
        "Se a pessoa não recobrar a consciência em cerca de 1 minuto, não respirar normalmente, tiver sofrido trauma ou apresentar dor no peito, falta de ar ou gestação.",
        "Nunca, pois todo desmaio é sempre passageiro e não precisa de avaliação médica.",
      ],
      answer: 2,
      explanation:
        "Inconsciência prolongada, ausência de respiração normal (que exige iniciar RCP imediatamente), quedas com trauma ou sintomas associados (como dor no peito, falta de ar ou sinais de AVC) são sinais de gravidade e exigem atendimento de urgência.",
    },
  ],

  "animais-peconhentos": [
    {
      question:
        "Após uma picada de animal peçonhento, qual cuidado inicial é seguro enquanto a pessoa busca atendimento?",
      options: [
        "Fazer um torniquete e cortar o local para retirar o veneno.",
        "Espremer ou sugar o ferimento e aplicar café, terra ou folhas.",
        "Manter a pessoa em repouso, lavar o local com água e sabão e procurar atendimento.",
        "Esperar para identificar a espécie antes de decidir se deve buscar ajuda.",
      ],
      answer: 2,
      explanation:
        "Mantenha a pessoa em repouso e procure atendimento sem demora. Não faça torniquete, cortes ou sucção nem aplique substâncias caseiras.",
      source: "Instituto Butantan (2017); Ministério da Saúde (2024)",
      locator: "Butantan, p. 36; Guia de Animais Peçonhentos, seção 8.9, p. 163",
      reviewedAt: "Revisão profissional pendente",
    },
    {
      question:
        "Uma pessoa foi picada e o animal está por perto. Qual é a conduta mais segura?",
      options: [
        "Tentar capturar o animal para levá-lo ao serviço de saúde.",
        "Manipular o animal com um pano para confirmar a espécie.",
        "Fotografar de perto antes de procurar atendimento.",
        "Não manipular nem capturar; uma foto só é aceitável se for segura e não atrasar o atendimento. Acione 192/193 ou consulte o CIATox.",
      ],
      answer: 3,
      explanation:
        "A segurança da pessoa vem primeiro. Não tente capturar ou manipular o animal, e não adie o atendimento para obter uma foto ou identificar a espécie.",
      source: "Instituto Butantan (2017); Ministério da Saúde (2024)",
      locator: "Butantan, seções educativas e p. 36; Guia de Animais Peçonhentos, seção 8.9, p. 163; diretório CIATox",
      reviewedAt: "Revisão profissional pendente",
    },
    {
      question:
        "Uma pessoa foi picada na mão e usa anéis e pulseiras. O que fazer enquanto busca atendimento?",
      options: [
        "Retirar os acessórios próximos ao local afetado, manter a pessoa em repouso e procurar atendimento sem demora.",
        "Manter os acessórios e apertar o local com um torniquete.",
        "Retirar os acessórios apenas depois de identificar a espécie do animal.",
        "Massagear a região e aguardar para ver se o inchaço diminui.",
      ],
      answer: 0,
      explanation:
        "A orientação é manter a pessoa em repouso, retirar acessórios ou itens apertados próximos ao local quando aplicável e buscar atendimento sem demora.",
      source: "Instituto Butantan (2017); Ministério da Saúde (2024)",
      locator: "Butantan, p. 36; Guia de Animais Peçonhentos, seção 8.9, p. 163",
      reviewedAt: "Revisão profissional pendente",
    },
    {
      question:
        "Após uma picada, alguém sugere passar café ou terra no local. Qual alternativa é segura?",
      options: [
        "Aplicar café para neutralizar o veneno e depois cobrir com terra limpa.",
        "Lavar o local com água e sabão, sem aplicar substâncias caseiras, e procurar atendimento.",
        "Fazer um corte superficial antes de lavar o local.",
        "Espremer a região para retirar o veneno antes de buscar ajuda.",
      ],
      answer: 1,
      explanation:
        "Lave o local com água e sabão sem atrasar a busca por atendimento. Não aplique café, terra ou outras substâncias caseiras, nem corte ou esprema a região.",
      source: "Instituto Butantan (2017); Ministério da Saúde (2024)",
      locator: "Butantan, p. 36; Guia de Animais Peçonhentos, seção 8.9, p. 163",
      reviewedAt: "Revisão profissional pendente",
    },
    {
      question:
        "Além de procurar atendimento após um acidente com animal peçonhento, onde consultar os contatos oficiais de orientação toxicológica do seu estado?",
      options: [
        "No diretório oficial do CIATox, sem adiar a busca por atendimento.",
        "Em redes sociais, aguardando a identificação da espécie.",
        "Somente com a pessoa que capturar o animal.",
        "Não é necessário procurar orientação profissional se o local já foi lavado.",
      ],
      answer: 0,
      explanation:
        "O Ministério da Saúde disponibiliza um diretório de CIATox por estado. A consulta é complementar e não deve atrasar a busca por atendimento médico; em uma emergência, acione o SAMU 192 ou os Bombeiros 193.",
      source: "Ministério da Saúde (2024); Ministério da Saúde, diretório CIATox",
      locator: "Guia de Animais Peçonhentos, seção 8.9, p. 163; diretório oficial CIATox",
      reviewedAt: "Revisão profissional pendente",
    },
  ],
};

function normalizeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function getQuizQuestions(protocol: Protocol): QuizQuestion[] {
  const exact = QUIZ_BANK[protocol.id];
  if (exact && exact.length > 0) return exact;

  const normalizedId = normalizeKey(protocol.id);
  const byNormalized = QUIZ_BANK[normalizedId];
  if (byNormalized && byNormalized.length > 0) return byNormalized;

  return [
    {
      question: protocol.question,
      options: protocol.options,
      answer: protocol.answer,
      explanation: protocol.explanation,
    },
  ];
}