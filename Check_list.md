# Check List de Desenvolvimento - Sniper II HFT

## Fase 1: Configuração e Estrutura Base
- [x] Inicializar repositório Git e estrutura de pastas (Monorepo ou Backend/Frontend separados).
- [x] Configurar NestJS (Backend) com TypeScript e Prisma.
- [x] Configurar React (Frontend) com Tailwind CSS.
- [x] Configurar MySQL e definir schema inicial no Prisma (`schema.prisma`).
- [x] Implementar conexão com Banco de Dados e Migrations iniciais.

## Fase 2: Autenticação e Gestão de Usuários
- [x] Implementar Módulo de Autenticação (JWT).
- [x] Criar Guard `ActiveGuard` para verificação de `isActive`.
- [x] Implementar CRUD de Usuários e Configurações de API (Polymarket).
- [x] Implementar CRUD de Baleias (`WhaleService`).

## Fase 3: Motor de Monitoramento (Watcher)
- [x] Implementar serviço de WebSocket para monitorar endereços de baleias.
- [x] Implementar lógica de filtro de entrada (Tempo de Mercado e Preço Máximo).
- [x] Integrar com API da Polymarket para dados de mercado em tempo real.

## Fase 4: Motor de Execução e Saída
- [x] Implementar `ExitStrategyService` para monitoramento de lucro e timeout.
- [x] Implementar execução de ordens (Compra e Venda) via API REST.
- [x] Implementar Módulo de Inteligência de Execução (Análise Técnica).
  - [x] PriceTrackerService (buffer circular de preços/candles).
  - [x] TechnicalAnalysisService (RSI, SMA, Pullback detection).
  - [x] ExecutionDecisionEngine (4 pontos de controle).
  - [x] Integração com WatcherService (fail-fast validation).
- [x] **NOVO**: Implementar Paper Trading (Modo Simulação).
  - [x] PaperTradingService com isolamento por baleia.
  - [x] PaperTradingController com endpoints de estatísticas.
  - [x] Recomendações automáticas para ativar modo real.
  - [x] Integração com WatcherService.

## Fase 5: Frontend e Dashboard

- [x] Criar Tela de Login e Autenticação.
- [x] Desenvolver Dashboard Principal com Logs em Tempo Real (WebSocket preparado).
- [x] Criar Painel de Configuração de API e Baleias (estrutura criada).
- [x] Implementar Painel de Paper Trading (estrutura criada).
  - [x] Estatísticas por baleia (isoladas).
  - [x] Comparativo de desempenho entre baleias.
  - [x] Botão para ativar modo real nas melhores baleias.
  - [x] Gráfico de P&L por baleia (preparado).
- [x] Implementar Botão de Pânico (Kill Switch) e Status do Sistema.
- [x] Design System completo (cores, animações, responsividade).
- [x] Autenticação com JWT e Context API.
- [x] Cliente HTTP integrado com interceptadores.
- [x] Componentes reutilizáveis e profissionais.

## Fase 6: Integração Frontend-Backend
- [ ] Conectar WebSocket para feed de logs em tempo real.
- [ ] Implementar endpoints de Paper Trading no dashboard.
- [ ] Criar página completa de configuração (API Keys, Baleias).
- [ ] Implementar página de Paper Trading com gráficos.
- [ ] Conectar Kill Switch ao backend.
- [ ] Testar fluxo completo de autenticação.

## Fase 7: Testes e Otimização
- [ ] Testes unitários dos componentes React.
- [ ] Testes de integração Frontend-Backend.
- [ ] Otimização de performance (Code splitting, lazy loading).
- [ ] Testes de responsividade em múltiplos dispositivos.
- [ ] Testes de acessibilidade (WCAG 2.1).

## Fase 8: Deploy e Documentação Final
- [ ] Preparar scripts de deploy (Vercel, Netlify ou Docker).
- [ ] Configurar variáveis de ambiente.
- [ ] Finalizar documentação do usuário.
- [ ] Criar manual de instalação e configuração.

