# Requisitos do GuIA Vital

## Objetivo

Criar uma aplicação web educativa de primeiros socorros para leigos, com um modo de emergência e um modo de estudo. O sistema deve apresentar informações curtas, acessíveis e baseadas em protocolos institucionais revisados.

## Escopo da primeira versão de front-end

- Página inicial com acesso rápido aos modos Emergência e Estudo.
- Modo Emergência com protocolos demonstrativos de engasgo, queimadura, sangramento, convulsão e desmaio.
- Botão direto para abrir o discador do SAMU pelo número 192.
- Leitura dos passos em voz usando recursos do navegador, mantendo o texto visível.
- Modo Estudo com cartões, quiz e progresso salvo localmente.
- Página "Meu progresso" com temas concluídos, percentual de avanço e próximos estudos.
- Cadastro opcional de uma pessoa de confiança, salvo somente no dispositivo, com atalho manual para abrir o discador.
- Assistente guIA com interface preparada para integração futura e respostas demonstrativas limitadas ao conteúdo aprovado.
- Chatbot guIA conectado a um endpoint server-side, com respostas ancoradas somente nos cinco protocolos versionados.
- O navegador nunca deve receber chaves de API ou credenciais do modelo.
- O chatbot deve limitar perguntas a engasgo, queimadura, sangramento, convulsão e desmaio, recusando diagnóstico, prescrição, doses e condutas fora do contexto.
- Em uma emergência atual, o chatbot deve priorizar o SAMU 192 e não realiza chamadas automáticas.
- Avisos de segurança e indicação das fontes dos protocolos.
- Cada protocolo deve registrar referências institucionais e o localizador da seção ou página usada.
- As perguntas do Quiz devem ser derivadas das orientações rastreadas, sem serem apresentadas como transcrições literais.
- O conteúdo deve permanecer identificado como pendente de revisão profissional até a validação final.
- Layout responsivo, acessível e visualmente inspirado em plataformas modernas de saúde, sem copiar identidade ou conteúdo de terceiros.

## Fontes de referência da primeira base

- SAMU Ceará;
- SAMU-192 São Paulo;
- Corpo de Bombeiros Militar de Goiás;
- MEC/UNIFAP;
- Comitê Internacional da Cruz Vermelha.

As fontes, URLs e localizadores usados por cada tema ficam documentados em `src/data/protocols.ts` e `first-aid-research-notes.md`.

## Fora do escopo inicial

- Diagnóstico médico.
- Prescrição ou recomendação de medicamentos.
- Leitura de fotos de remédios.
- Ligação automática para familiares.
- Banco de dados e autenticação.
- Uso da IA como fonte livre de condutas médicas.
- Uso operacional do conteúdo antes de revisão profissional.
- Respostas abertas da IA sem contexto versionado.

## Regras para contato de confiança

- O contato é opcional e pode ser editado ou removido pelo usuário.
- O número fica no LocalStorage nesta etapa e não é enviado para um servidor.
- O sistema nunca liga ou envia mensagens automaticamente.
- O atalho de contato apenas abre o discador do dispositivo após ação explícita do usuário.
