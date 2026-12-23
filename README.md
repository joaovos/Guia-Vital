# GuIA Vital

## Sobre o projeto

O **GuIA Vital** é uma aplicação web educativa de primeiros socorros, desenvolvida como parte do **Trabalho de Conclusão de Curso (TCC) do projeto FORD ENTER IA**.

A proposta é oferecer uma experiência acessível para que pessoas leigas consultem orientações iniciais baseadas em protocolos institucionais e estudem primeiros socorros por meio de conteúdos curtos, quizzes e cenários simulados. O nome da inteligência artificial do projeto é **guIA**.

## Funcionalidades

A aplicação oferece consulta educativa de seis protocolos: engasgo, queimadura, sangramento, convulsão, desmaio e animais peçonhentos. Há passos numerados, cuidados a evitar, quizzes por tema (30 questões no total), progresso por conta, contato de confiança, canais oficiais para SAMU 192, Bombeiros 193 e CIATox, leitura por voz no navegador e chat conversacional com histórico visual.

As respostas da guIA são geradas por uma LLM quando as credenciais server-side estão disponíveis. O chat também possui fallback local limitado aos protocolos versionados para permitir testes sem credenciais.

## Base documental

A base documental está em `backend/knowledge_base/`:

- `sources.yaml` cataloga fontes, URLs e temas;
- `protocols.json` é o conteúdo canônico revisado manualmente;
- `reviewed/protocolos.md` apresenta a síntese legível por tema;
- `knowledge-base.json` é o artefato gerado para o runtime.

Governança editorial das fontes:

- **Base principal dos cinco temas iniciais:** *Manual de Primeiros Socorros para Leigos* — SAMU-192 São Paulo (2022), com fontes institucionais complementares catalogadas em `sources.yaml`.
- **Expansão da Fase 1 — animais peçonhentos:** Instituto Butantan (2017), Ministério da Saúde (2024, seção 8 e item 8.9, p. 163), página temática do Ministério da Saúde e diretório oficial do CIATox, atualizado em 13/06/2025.
- **Fonte restrita/histórica:** CICV (2006; versão em português de 2007), destinada a socorristas bem treinados em conflitos armados e situações de violência. Não é fonte principal para leigos e foi removida das referências ativas do protocolo de engasgo.
- **Fonte avaliada e descartada:** AHA 2025, Parte 9 (ACLS/SAV), por escopo hospitalar/medicamentoso e qualidade inadequada da tradução automática.
- **Próximas fases planejadas:** Fase 2 — `intoxicacao-domestica`, com SINITOX/Fiocruz; Fase 3 — aprofundamento de engasgo por faixa etária com o Guia n.º 222 da SBP (2025).

Os PDFs originais não são distribuídos automaticamente. Quando a licença de redistribuição não estiver clara, o projeto mantém a URL oficial e o localizador da página ou seção. A revisão profissional dos protocolos permanece pendente.

## Como a guIA funciona

O navegador envia a pergunta para `/api/chat`. O Vite encaminha a requisição para o serviço Python `backend/server/assistant.py`, iniciado junto com o site. O Python seleciona o tema explicitamente citado na mensagem, carrega o protocolo correspondente do JSON versionado e inclui esse contexto e os últimos turnos da conversa em um prompt de escopo fechado antes de chamar o endpoint OpenAI-compatible no servidor. Perguntas ambíguas ou fora dos seis temas recebem esclarecimento ou uma resposta de limite, sem usar automaticamente o tema que estiver aberto na interface.

Isso é **grounding por contexto e seleção de tema**, não treinamento permanente nem RAG vetorial com embeddings. A LLM recebe o protocolo versionado durante a solicitação, mas não aprende automaticamente com as conversas. Sem credenciais ou em caso de falha do serviço, o fallback local responde a partir do mesmo JSON. A guIA é estritamente educativa: não diagnostica, não prescreve medicamentos ou doses e não substitui atendimento profissional. Os atalhos para SAMU 192, Bombeiros 193 e CIATox são apenas informativos e não iniciam chamadas automaticamente.

## Tecnologias

- React;
- TypeScript;
- Vite;
- Python 3.10+ sem dependências externas para o serviço local;
- Web Speech API;
- LocalStorage para progresso e contato de confiança;
- LLM acessada server-side.

## Como executar localmente

Pré-requisitos: Node.js, npm e Python 3 instalados.

Instale as dependências JavaScript:

```bash
cd frontend
npm install
```

Gere ou atualize a base documental:

```bash
npm run build:knowledge
```

Inicie Vite e Python juntos:

```bash
npm run dev
```

Depois, acesse o endereço exibido pelo Vite. O assistente Python ficará em `http://127.0.0.1:8001` e não deve ser acessado diretamente pelo navegador.

Para executar somente o assistente Python:

```bash
cd backend
python server/assistant.py
```

Para gerar a versão de produção:

```bash
npm run build
```

O comando de build compila somente o front-end. O pipeline documental continua disponível separadamente com `npm run build:knowledge`.

## Configuração da API Gemini

O projeto aceita uma chave do Google AI Studio por meio do endpoint OpenAI-compatible oficial do Gemini. Copie `backend/.env.example` para `backend/.env.local` e substitua o valor da chave:

```powershell
Copy-Item backend/.env.example backend/.env.local
```

No Windows, o arquivo `.env.local` deve conter:

```env
GEMINI_API_KEY=sua_chave_real_do_google_ai_studio
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/openai/
GUIAVITAL_MODEL=gemini-3.5-flash-lite
```

Depois, execute `npm run dev` dentro de `frontend/`. O serviço Python carrega esse arquivo automaticamente. Nunca coloque a chave diretamente em `backend/server/assistant.py`, no React ou no GitHub. O `.gitignore` já impede que `.env.local` seja versionado. A documentação oficial do endpoint está em [OpenAI compatibility — Gemini API](https://ai.google.dev/gemini-api/docs/openai).

Também continuam aceitas as variáveis `BUILT_IN_FORGE_API_URL` e `BUILT_IN_FORGE_API_KEY` para o backend gerenciado anterior. Sem nenhuma credencial, o endpoint retorna uma resposta local identificada internamente como `mode: local`.

A porta do serviço Python pode ser alterada com `PORT` ou `GUIAVITAL_ASSISTANT_PORT`. O frontend pode usar `VITE_GUIAVITAL_ASSISTANT_URL` para apontar para um backend externo; no desenvolvimento, deixe o valor vazio para usar o proxy do Vite.

## Hospedagem: Render + Vercel

O backend Python pode ser hospedado no Render. Configure nele apenas as variáveis
de servidor e de credenciais:

- `GEMINI_API_KEY`, `GEMINI_API_URL` e `GUIAVITAL_MODEL`;
- `HOST` e `PORT` (o Render geralmente fornece `PORT`);
- `ALLOWED_ORIGINS`, com as URLs públicas da Vercel separadas por vírgulas.

O front-end da Vercel deve receber `VITE_GUIAVITAL_ASSISTANT_URL` com a URL
pública do backend, sem incluir `/api/chat`. Deixe essa variável vazia no
desenvolvimento local: o navegador continuará usando `/api/chat` pelo proxy do
Vite, que encaminha para `127.0.0.1:8001`.

Nunca coloque `GEMINI_API_KEY` em uma variável `VITE_*`, no front-end ou no
arquivo `dist/`.

## Estrutura principal

```text
frontend/src/          # Interface, componentes, dados e estilos
frontend/public/       # Assets públicos
frontend/scripts/      # Inicialização conjunta dos serviços
backend/server/        # Runtime Python da guIA
backend/knowledge_base/# Fontes catalogadas e conteúdo documental revisado
pipeline/              # Geração da base JSON
architecture.md        # Decisões de arquitetura
requirements.md        # Requisitos e limites do produto
```

## Segurança e limitações

O GuIA Vital é um projeto educativo e acadêmico. Não realiza diagnóstico, não prescreve medicamentos e não substitui o SAMU, o Corpo de Bombeiros ou profissionais de saúde. Em uma emergência real, procure ajuda profissional e acione o serviço oficial adequado.

O conteúdo deve passar por revisão de profissional ou organização competente antes de qualquer uso operacional. O sistema nunca realiza chamadas automáticas para o SAMU ou para contatos de confiança.

## Contexto acadêmico

Projeto desenvolvido para o **Projeto Integrador — Desenvolvimento de Aplicação com IA**, da trilha de Inteligência Artificial do **FORD ENTER IA**.
