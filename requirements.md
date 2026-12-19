# Requisitos do GuIA Vital

## Objetivo

Criar uma aplicação web educativa de primeiros socorros para leigos, com um modo de emergência e um modo de estudo. O sistema deve apresentar informações curtas, acessíveis e baseadas em protocolos revisados.

## Escopo da primeira versão de front-end

- Página inicial com acesso rápido aos modos Emergência e Estudo.
- Modo Emergência com protocolos demonstrativos de engasgo, queimadura, sangramento, convulsão e desmaio.
- Botão direto para abrir o discador do SAMU pelo número 192.
- Leitura dos passos em voz usando recursos do navegador, mantendo o texto visível.
- Modo Estudo com cartões, quiz e progresso salvo localmente.
- Página "Meu progresso" com temas concluídos, percentual de avanço e próximos estudos.
- Cadastro opcional de uma pessoa de confiança, salvo somente no dispositivo, com atalho manual para abrir o discador.
- Assistente guIA com interface preparada para integração futura e respostas demonstrativas limitadas ao conteúdo aprovado.
- Avisos de segurança e indicação das fontes dos protocolos.
- Layout responsivo, acessível e visualmente inspirado em plataformas modernas de saúde, sem copiar identidade ou conteúdo de terceiros.

## Fora do escopo inicial

- Diagnóstico médico.
- Prescrição ou recomendação de medicamentos.
- Leitura de fotos de remédios.
- Ligação automática para familiares.
- Banco de dados e autenticação.
- Uso da IA como fonte livre de condutas médicas.

## Regras para contato de confiança

- O contato é opcional e pode ser editado ou removido pelo usuário.
- O número fica no LocalStorage nesta etapa e não é enviado para um servidor.
- O sistema nunca liga ou envia mensagens automaticamente.
- O atalho de contato apenas abre o discador do dispositivo após ação explícita do usuário.
