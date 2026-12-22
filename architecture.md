# Arquitetura e direção visual — GuIA Vital

## Estrutura de pastas

```text
Guia Vital/
├── frontend/
│   ├── src/                         # Interface, componentes, dados e estilos
│   ├── public/                      # Assets públicos
│   ├── scripts/                     # Inicialização conjunta dos serviços
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── server/
│   │   ├── assistant.py             # Serviço Python da guIA
│   │   └── rag_engine.py           # Recuperação RAG local
│   └── knowledge_base/
│       ├── sources.yaml             # Catálogo de fontes, URLs e temas
│       ├── protocols.json           # Conteúdo canônico revisado manualmente
│       ├── knowledge-base.json      # Artefato gerado pelo pipeline
│       └── reviewed/protocolos.md   # Síntese legível e auditável por tema
├── pipeline/
│   └── build_knowledge_base.py      # Gera a base usada pelo assistente
├── architecture.md
├── requirements.md
└── README.md
```

## Arquitetura de execução

O front-end continua sendo React + TypeScript + Vite. O comando `npm run dev`, executado em `frontend/`, inicia dois processos locais: o servidor Python da guIA na porta 8001 e o Vite na porta 3000. O navegador chama `/api/chat` no mesmo host do Vite; o proxy encaminha a requisição para o serviço Python. Assim, o navegador não conhece as credenciais do modelo e o Python roda junto com o site durante o desenvolvimento.

O serviço Python usa somente a biblioteca padrão. Ele carrega `backend/knowledge_base/reviewed/chunks_copilot.jsonl`, recebe a mensagem e os seis últimos turnos, monta o prompt com o contexto documentado e chama o endpoint OpenAI-compatible quando as credenciais gerenciadas estão disponíveis. Sem credenciais, retorna um fallback local limitado aos cinco protocolos e informa internamente `mode: local`.

## Pipeline documental

A base foi separada do código da interface para facilitar a explicação acadêmica e a revisão profissional. `backend/knowledge_base/protocols.json` contém o conteúdo canônico dos cinco temas, `sources.yaml` cataloga as fontes, e `pipeline/build_knowledge_base.py` gera o JSON consumido em runtime. O pipeline não baixa documentos automaticamente, não inventa conteúdo e não substitui a revisão humana.

Os PDFs originais não são obrigatoriamente distribuídos no repositório público. Quando a licença de redistribuição não estiver clara, o projeto conserva a URL oficial, o localizador da página ou seção e uma síntese revisada. Isso mantém a rastreabilidade sem presumir direitos de redistribuição.

## Chat e grounding

O chat não é uma fonte aberta de condutas médicas. O assistente Python aplica um prompt de escopo fechado, injeta somente os cinco protocolos versionados e suas referências institucionais e orienta a guIA a recusar diagnóstico, prescrição, doses e temas fora do escopo. Em uma emergência atual, a resposta deve priorizar o acionamento do SAMU 192 e a orientação do atendente.

A LLM não é treinada permanentemente durante o uso. A cada pergunta, o servidor injeta o contexto documental. Tecnicamente, isso é grounding por contexto com uma base documental versionada; não é fine-tuning nem aprendizado automático a partir das conversas.

## Decisões mantidas

O progresso do modo estudo e o contato de confiança permanecem no LocalStorage. O botão `tel:192` exige ação explícita e não realiza chamadas automáticas. A Web Speech API lê as respostas no navegador, sem enviar dados adicionais para o servidor. A revisão profissional do conteúdo continua obrigatória antes de uso operacional.

## Direção visual

A página usa uma faixa superior compacta, um hero assimétrico com ação de emergência destacada e uma área de trabalho em duas colunas: protocolo/estudo à esquerda e guIA/contexto à direita. Em telas menores, as colunas se empilham e a ação de emergência permanece visível.

O azul-petróleo comunica confiança; coral sinaliza atenção; o fundo marfim mantém a leitura confortável. A interface usa cartões arredondados, sombras suaves, transições curtas e tipografia sans-serif de alto contraste. Nenhuma animação deve atrasar a leitura em situação de emergência.
