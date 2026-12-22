# Requisitos do GuIA Vital

## Objetivo

Criar uma aplicação web educativa de primeiros socorros para leigos, com um modo de emergência e um modo de estudo. O sistema deve apresentar informações curtas, acessíveis e baseadas em protocolos institucionais revisados.

## Funcionalidades

- Página inicial com acesso rápido aos modos Emergência e Estudo.
- Modo Emergência com protocolos de engasgo, queimadura, sangramento, convulsão e desmaio.
- Botão direto para abrir o discador do SAMU pelo número 192.
- Leitura dos passos em voz usando recursos do navegador, mantendo o texto visível.
- Modo Estudo com cartões, quiz e progresso salvo localmente.
- Página de progresso com temas concluídos, percentual de avanço e próximos estudos.
- Cadastro opcional de uma pessoa de confiança, salvo somente no dispositivo, com atalho manual para abrir o discador.
- Chat conversacional da guIA com histórico visual, respostas geradas por LLM e opção de áudio.
- Serviço Python executado junto com o Vite durante o desenvolvimento, mantendo a chamada da LLM no servidor.
- Base documental versionada, com fontes, URLs, localizadores, sínteses revisadas e status de revisão.
- Pipeline Python reproduzível para gerar o artefato `backend/knowledge_base/knowledge-base.json`.

## Regras do chatbot

- O navegador nunca deve receber chaves de API ou credenciais do modelo.
- O chatbot deve limitar perguntas a engasgo, queimadura, sangramento, convulsão e desmaio.
- A guIA deve usar somente o contexto versionado da base documental.
- A guIA deve recusar diagnóstico, prescrição, doses e condutas fora do contexto.
- Em uma emergência atual, a guIA deve priorizar o SAMU 192 e não realizar chamadas automaticamente.
- O usuário deve poder ouvir as respostas em português brasileiro por ação explícita.
- As respostas devem indicar a base documental correspondente quando aplicável.

## Fontes de referência da primeira base

- SAMU Ceará;
- SAMU-192 São Paulo;
- Corpo de Bombeiros Militar de Goiás;
- MEC/UNIFAP;
- Comitê Internacional da Cruz Vermelha.

As fontes, URLs e localizadores usados por tema ficam em `backend/knowledge_base/sources.yaml`, `backend/knowledge_base/protocols.json` e `frontend/src/data/protocols.ts`.

## Segurança e revisão

O conteúdo permanece identificado como `Revisão profissional pendente` até a validação final. O pipeline não baixa nem publica automaticamente documentos e não substitui revisão humana. Os PDFs somente devem ser incluídos no repositório se houver autorização ou licença compatível; caso contrário, devem ser referenciados por URL oficial e localizador.

## Fora do escopo inicial

- Diagnóstico médico.
- Prescrição ou recomendação de medicamentos.
- Leitura de fotos de remédios.
- Ligação automática para familiares.
- Banco de dados e autenticação.
- Uso da IA como fonte livre de condutas médicas.
- Uso operacional do conteúdo antes de revisão profissional.
- Respostas abertas da IA sem contexto versionado.
- Treinamento permanente ou ajuste automático do modelo a partir das conversas.
