# Change Log

## [2024-05-23] Fase 3: Motor de Monitoramento
- Implementado `WatcherService` com conexão WebSocket à Polymarket.
- Adicionado cache local de baleias ativas para performance.
- Implementada lógica de subscrição ao canal de "trades".
- Implementada lógica de validação de trades (Filtros de Preço e Tempo).
- Integrado `HttpModule` para chamadas à API REST da Polymarket.

## [2024-05-23] Fase 2: Configuração do Bot
- Implementado CRUD completo para `BotConfig`.
- Criado `BotConfigModule`, `BotConfigService` e `BotConfigController`.
- Adicionados DTOs para criação e atualização de configurações de API.
- Rotas de configuração protegidas com `JwtAuthGuard` e `ActiveGuard`.

## [2024-05-23] Fase 2: Gestão de Baleias
- Implementado CRUD completo para `Whale`.
- Criado `WhalesModule`, `WhalesService` e `WhalesController`.
- Adicionados DTOs para criação e atualização de baleias.
- Rotas de baleias protegidas com `JwtAuthGuard` e `ActiveGuard`.

## [2024-05-23] Fase 2: Autenticação
- Implementado módulo de autenticação com JWT.
- Criado `UsersModule` e `UsersService` para interação com o banco de dados.
- Implementado `LocalStrategy` para autenticação via email/senha.
- Implementado `JwtStrategy` para validação de tokens JWT.
- Criado `ActiveGuard` para verificar se o usuário está ativo.
- Adicionados endpoints de `/auth/login` e `/auth/register`.

## [2024-05-23] Inicialização do Projeto
- Criação da estrutura inicial de documentação.
- Definição do `Blueprint.md` com especificações técnicas e regras de negócio.
- Criação do `README.md` com visão geral do projeto.
- Criação do `Check_list.md` para roteiro de desenvolvimento.
