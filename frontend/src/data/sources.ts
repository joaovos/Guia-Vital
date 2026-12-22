export type SourceMaterial = {
  id: string;
  priority: string;
  badgeTone: "teal" | "gold" | "coral";
  title: string;
  organization: string;
  category: string;
  description: string;
  topics: string[];
  url: string;
  linkLabel: string;
  note?: string;
};

export const SOURCE_MATERIALS: SourceMaterial[] = [
  {
    id: "samu-192",
    priority: "P1 · Base principal",
    badgeTone: "teal",
    title: "Manual de Primeiros Socorros para Leigos",
    organization: "SAMU-192 São Paulo (2022)",
    category: "Emergências cotidianas",
    description:
      "Manual técnico de referência utilizado para estruturar as condutas iniciais em emergências pré-hospitalares, priorizando reconhecimento rápido de gravidade, segurança da cena e acionamento do 192.",
    topics: [
      "Engasgo em adultos, crianças e bebês",
      "Queimaduras térmicas e sinais de alerta",
      "Controle de sangramentos externos",
      "Conduta inicial em convulsões e RCP",
    ],

    url: "https://www.prefeitura.sp.gov.br/cidade/secretarias/upload/saude/MANUAL_PRIMEIROS_SOCORROS_PARA_LEIGOS.pdf",
    linkLabel: "Acessar material SAMU 192",
  },
  {
    id: "mec-unifap",
    priority: "P2 · Base complementar",
    badgeTone: "gold",
    title: "Cartilha / Guia de Primeiros Socorros no Ambiente Escolar",
    organization: "MEC / UNIFAP",
    category: "Ambiente escolar e infantil",
    description:
      "Material educativo complementar usado para adaptar orientações a situações comuns em escolas, creches e espaços coletivos, com linguagem acessível para leigos, educadores e responsáveis.",
    topics: [
      "Engasgo infantil e cuidados no ambiente escolar",
      "Primeiros cuidados em pequenos ferimentos e quedas",
      "Acidentes cotidianos com crianças",
      "Prevenção e acionamento de socorro profissional",
    ],
    
    url: "https://www.gov.br/mec/pt-br/proleei/arquivos/GUIAPRIMEIROSSOCORROSLEEINORTEUNIFAP.pdf",
    linkLabel: "Acessar material MEC / UNIFAP",
  },
  {
    id: "butantan-animais-venenosos-2017",
    priority: "P1 · Animais peçonhentos",
    badgeTone: "teal",
    title:
      "Animais venenosos: serpentes, anfíbios, aranhas, escorpiões, insetos e lacraias",
    organization: "Instituto Butantan (2017)",
    category: "Cuidados iniciais e prevenção",
    description:
      "Fonte educativa principal para organizar cuidados iniciais seguros e prevenção, sem reproduzir taxonomia detalhada ou tratamento hospitalar.",
    topics: [
      "Acidentes com animais peçonhentos",
      "Cuidados iniciais e itens a evitar",
      "Orientações educativas gerais",
    ],
    url: "https://publicacoeseducativas.butantan.gov.br/web/animais-venenosos/pages/pdf/animais_venenosos.pdf",
    linkLabel: "Acessar material do Butantan",
    note: "2.ª edição revista e ampliada, São Paulo, 2017, 40 páginas. Revisão profissional pendente.",
  },
  {
    id: "ministerio-saude-animais-peconhentos-2024",
    priority: "P2 · Conferência institucional",
    badgeTone: "gold",
    title: "Guia de Animais Peçonhentos do Brasil",
    organization: "Ministério da Saúde (2024)",
    category: "Orientações institucionais",
    description:
      "Conferência institucional com foco na seção 8 sobre prevenção e no item 8.9 sobre primeiros-socorros.",
    topics: [
      "Prevenção de acidentes (seção 8)",
      "Primeiros-socorros (item 8.9, p. 163)",
    ],
    url: "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/publicacoes/guia-animais-peconhentos-do-brasil.pdf",
    linkLabel: "Acessar guia do Ministério da Saúde",
    note: "Brasília, 2024, 164 páginas, licença CC BY-NC-SA 4.0. Revisão profissional pendente.",
  },
  {
    id: "ministerio-saude-animais-peconhentos",
    priority: "P2 · Página oficial",
    badgeTone: "gold",
    title: "Animais peçonhentos",
    organization: "Ministério da Saúde",
    category: "Orientação e canais oficiais",
    description:
      "Página institucional para consulta de primeiros cuidados, itens a evitar e encaminhamento a serviços oficiais.",
    topics: ["Primeiros cuidados", "SAMU 192", "Bombeiros 193", "CIATox"],
    url: "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos",
    linkLabel: "Consultar página temática do Ministério da Saúde",
    note: "Consulta em 22/12/2026.",
  },
  {
    id: "ministerio-saude-ciatox",
    priority: "Canal oficial",
    badgeTone: "teal",
    title: "Contatos dos CIATox por estado",
    organization: "Ministério da Saúde",
    category: "Orientação telefônica toxicológica",
    description:
      "Diretório oficial para localizar os Centros de Informação e Assistência Toxicológica por estado.",
    topics: ["CIATox por estado", "Animais peçonhentos"],
    url: "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/ciatox",
    linkLabel: "Consultar diretório do CIATox",
    note: "Página publicada em 15/12/2023, atualizada em 13/06/2025; consulta em 22/12/2026.",
  },
  {
    id: "cicv-primeiros-socorros-historico",
    priority: "Restrita · Histórica",
    badgeTone: "coral",
    title: "Primeiros Socorros em conflitos armados e outras situações de violência",
    organization: "Comitê Internacional da Cruz Vermelha (2006; versão PT 2007)",
    category: "Fora da base principal para leigos",
    description:
      "Material destinado a socorristas bem treinados em conflitos armados e situações de violência; mantido apenas como referência histórica.",
    topics: [],
    url: "https://www.icrc.org/sites/default/files/external/doc/pt/assets/files/other/icrc_007_0870.pdf",
    linkLabel: "Consultar fonte histórica",
    note: "Não é utilizado como fonte principal nos protocolos educativos para leigos.",
  },
];