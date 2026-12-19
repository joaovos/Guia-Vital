# Arquitetura e direção visual — GuIA Vital

## Estrutura de pastas

```text
GuIA Vital/
├── public/
│   └── manus-routes.json
├── server/
│   └── chat-api.ts
├── src/
│   ├── data/
│   │   └── protocols.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── architecture.md
├── requirements.md
├── index.html
├── package.json
├── tsconfig.app.json
├── tsconfig.node.json
├── tsconfig.json
└── vite.config.ts
```

## Arquitetura atual

- Front-end React + TypeScript + Vite.
- Protocolos demonstrativos em arquivo versionável, sem banco de dados.
- Progresso do modo estudo salvo localmente no navegador.
- Página de progresso com resumo, trilha de temas e próximo estudo.
- Cadastro opcional de pessoa de confiança salvo no LocalStorage, sem chamadas automáticas.
- Quiz por protocolo com feedback imediato e marcação de tema concluído.
- Web Speech API para leitura de instruções em português brasileiro.
- Botão `tel:192` para abrir o discador do aparelho; a chamada depende da confirmação do usuário.
- Interface da guIA preparada para futura integração com um endpoint seguro de IA ancorado em protocolos revisados.
- Endpoint `/api/chat` executado pelo middleware do Vite durante o desenvolvimento, com chamada server-side ao LLM quando as credenciais gerenciadas estão disponíveis.
- O endpoint envia apenas a pergunta, o protocolo selecionado e o contexto versionado dos cinco protocolos; a chave nunca é enviada ao navegador.
- O modelo escolhido para o primeiro piloto é `gpt-6-luna`, com esforço baixo para priorizar latência e custo no chat educativo.
- Fora do ambiente com credenciais do backend, o endpoint usa uma resposta local limitada aos protocolos, sem fingir que houve consulta ao modelo.

## Decisão sobre contato de confiança

O recurso foi incluído como uma camada de apoio, não como automação de emergência. Nesta etapa o nome e o telefone ficam somente no dispositivo do usuário. A ação de contato usa `tel:` e depende de toque e confirmação no telefone. Uma futura integração com SMS, WhatsApp ou telefonia exigiria backend seguro, consentimento explícito, provedor externo e controle de custos.

## Decisão sobre progresso

O progresso pertence ao modo de estudo e é salvo localmente por protocolo. Isso permite demonstrar personalização sem introduzir autenticação ou banco de dados. Se o produto precisar sincronizar o progresso entre dispositivos, essa decisão poderá ser revisitada com autenticação e persistência no servidor.

## Decisão sobre o chatbot

O chat não é uma fonte aberta de condutas médicas. O servidor aplica um prompt de escopo fechado, injeta somente os protocolos versionados e orienta a guIA a recusar diagnóstico, prescrição, doses e temas fora do escopo. Em uma emergência atual, a resposta deve priorizar o acionamento do SAMU 192 e a orientação do atendente. A revisão profissional do conteúdo continua obrigatória antes de uso operacional.

## Direção visual

### Movimento

Saúde digital editorial: uma mistura de clareza clínica, acolhimento humano e cartões de serviço com ritmo leve.

### Princípios

1. A emergência aparece primeiro e nunca fica escondida.
2. Cada instrução é curta, numerada e visualmente escaneável.
3. Azul-petróleo comunica confiança; coral sinaliza atenção sem parecer alarmista.
4. Bordas arredondadas, sombras suaves e grandes áreas de respiro reduzem a sensação de complexidade.

### Filosofia de cores

O azul-petróleo é a cor proprietária do GuIA Vital: calmo, confiável e distinto do azul hospitalar genérico. O fundo marfim mantém a leitura confortável. Coral é reservado para ações críticas, enquanto o verde é usado para progresso e confirmação.

### Layout

A página usa uma faixa superior compacta, um hero assimétrico com ação de emergência destacada e uma área de trabalho em duas colunas: protocolo/estudo à esquerda e guIA/contexto à direita. Em telas menores, as colunas se empilham e a ação de emergência permanece visível.

### Elementos de assinatura

- Marca “GuIA Vital” com o “IA” destacado em uma cápsula coral.
- Pílula de status “conteúdo revisado”.
- Cartão de emergência coral com chamada explícita para o 192.

### Interação e animação

Usar transições curtas, suaves e funcionais: cartões elevam levemente no hover, tabs mudam por cor e sombra, e o indicador de seleção desliza sem exagero. Nenhuma animação deve atrasar a leitura em situação de emergência.

### Tipografia

Inter ou sistema sans-serif para leitura rápida. Títulos em peso 800, corpo em 400/500 e microcopy em 700. Contraste mínimo AA como regra.

### Essência da marca

Um guia inteligente para agir com mais clareza nos primeiros minutos — acessível, responsável e educativo.

Personalidade: calmo, direto, cuidadoso.

### Voz da marca

- Títulos: “Clareza para agir quando importa.”
- CTA: “Ver instruções agora” e “Treinar este tema”.

### Conceito de marca

Um monograma “G” formado por um caminho contínuo que termina em um pequeno ponto de orientação, acompanhado de uma cápsula “IA”. Nesta primeira etapa, o símbolo é reproduzido com CSS para não depender de imagens externas.
