# GuIA Vital

## Sobre o projeto

O **GuIA Vital** é uma aplicação web educativa de primeiros socorros, desenvolvida como parte do **Trabalho de Conclusão de Curso (TCC) do projeto FORD ENTER IA**.

A proposta é oferecer uma experiência simples e acessível para que pessoas leigas possam consultar orientações iniciais baseadas em protocolos institucionais e também estudar primeiros socorros por meio de conteúdos curtos, quizzes e cenários simulados.

O nome da inteligência artificial do projeto é **guIA**. Ela foi pensada para explicar conteúdos aprovados em linguagem simples, sem diagnosticar, prescrever medicamentos ou substituir profissionais de saúde.

## Funcionalidades da primeira versão

- Modo Emergência com protocolos demonstrativos;
- Modo Estudo para treinamento de leigos;
- Protocolos de engasgo, queimadura, sangramento, convulsão e desmaio;
- Passos numerados e seção de cuidados a evitar;
- Leitura das instruções em voz pelo navegador;
- Botão para abrir o discador do SAMU pelo número 192;
- Quiz com feedback imediato por protocolo;
- Perguntas e alternativas rastreadas a fontes institucionais, sem transcrição literal;
- Página "Meu progresso" com trilha de estudos e percentual de conclusão;
- Cadastro opcional de uma pessoa de confiança, salvo somente no dispositivo, com ligação manual pelo discador;
- Progresso e contato armazenados localmente, sem autenticação ou banco de dados;
- Interface da guIA preparada para futura integração com um modelo de IA baseado em protocolos validados;
- Chatbot guIA conectado a um endpoint seguro, com contexto fechado nos cinco protocolos versionados;
- Exibição das fontes, localizadores e status de revisão do conteúdo;
- Layout responsivo para computadores e dispositivos móveis.

## Fontes e revisão

A base inicial foi complementada com materiais do **SAMU Ceará**, do **SAMU-192 São Paulo**, do **Corpo de Bombeiros Militar de Goiás**, do **MEC/UNIFAP** e do **Comitê Internacional da Cruz Vermelha**. As referências e seções usadas por protocolo estão registradas em `src/data/protocols.ts` e em `first-aid-research-notes.md`.

A revisão por profissional habilitado ainda está pendente. Até essa etapa, o conteúdo deve ser considerado demonstrativo e acadêmico, não uma orientação operacional ou certificação de primeiros socorros.

## Tecnologias

- React;
- TypeScript;
- Vite;
- CSS responsivo;
- Web Speech API;
- LocalStorage para progresso, preferências e contato de confiança.

A primeira versão não utiliza banco de dados, autenticação ou Prisma. Os protocolos estão organizados em arquivo versionável para facilitar a compreensão, a revisão e a apresentação acadêmica.

## Como o chatbot funciona

O cartão da guIA envia a pergunta para o endpoint `/api/chat`. A chamada ao modelo acontece no servidor quando o backend gerenciado está disponível, mantendo as credenciais fora do navegador. O prompt do servidor inclui apenas os protocolos versionados e instrui a guIA a não diagnosticar, prescrever medicamentos, informar doses ou responder fora do escopo.

Quando o projeto é executado localmente sem as credenciais do backend, o endpoint usa um fallback limitado aos textos versionados. Esse fallback é identificado internamente como modo local e não representa uma consulta ao modelo.

O primeiro piloto usa o modelo `gpt-6-luna` com esforço baixo, escolhido para priorizar respostas rápidas e custo menor no chat educativo. Antes de qualquer publicação, o prompt e as respostas precisam ser testados com perguntas dentro e fora do escopo, além de passar pela revisão profissional do conteúdo.

## Como executar localmente

Pré-requisitos:

- Node.js instalado;
- npm instalado.

Instale as dependências:

```bash
npm install
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

Depois, acesse o endereço exibido pelo Vite no terminal.

Para gerar a versão de produção:

```bash
npm run build
```

## Estrutura principal

```text
public/
  logo.png
  manus-routes.json
src/
  data/protocols.ts  # Protocolos, referências e questões rastreáveis
  App.tsx            # Interface e interações principais
  main.tsx           # Entrada da aplicação
  styles.css         # Identidade visual e responsividade
first-aid-research-notes.md # Fontes consultadas e limitações
architecture.md      # Decisões de arquitetura e design
requirements.md      # Requisitos e limites do produto
```

## Segurança e limitações

O GuIA Vital é um projeto educativo e acadêmico. Ele não realiza diagnóstico, não prescreve medicamentos e não substitui o SAMU, o Corpo de Bombeiros ou profissionais de saúde.

Em uma emergência real, procure ajuda profissional e acione o serviço oficial adequado. O conteúdo desta versão deve passar por revisão de profissional ou organização competente antes de qualquer uso operacional.

A inteligência artificial deverá responder somente com base em conteúdos revisados e versionados. Caso não tenha informação suficiente, deve informar sua limitação em vez de inventar uma orientação.

## Contexto acadêmico

Projeto desenvolvido para o **Projeto Integrador — Desenvolvimento de Aplicação com IA**, da trilha de Inteligência Artificial do **FORD ENTER IA**.
