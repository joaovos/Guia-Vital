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
    title: "Protocolos de Suporte Básico de Vida — SAMU 192",
    organization: "Ministério da Saúde (SAMU 192)",
    category: "Emergências cotidianas",
    description:
      "Manual técnico de referência utilizado para estruturar as condutas iniciais em emergências pré-hospitalares, priorizando reconhecimento rápido de gravidade, segurança da cena e acionamento do 192.",
    topics: [
      "Engasgo em adultos, crianças e bebês",
      "Queimaduras térmicas e sinais de alerta",
      "Controle de sangramentos externos",
      "Conduta inicial em convulsões e RCP",
    ],

    url: "https://www.prefeitura.sp.gov.br/cidade/secretarias/upload/saude/MANUAL_PRIMEIROS_SOCORROS_PARA_LEIGOS.pdf ",
    linkLabel: "Acessar material SAMU 192",
    note: "Cole a URL oficial do documento utilizado no campo url de src/data/sources.ts.",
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
    note: "Cole a URL oficial do documento utilizado no campo url de src/data/sources.ts.",
  },
];