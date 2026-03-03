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
- [ ] Implementar `ExitStrategyService` para monitoramento de lucro e timeout.
- [ ] Implementar execução de ordens (Compra e Venda) via API REST.
- [ ] Implementar Modo Simulação (Paper Trading).

## Fase 5: Frontend e Dashboard
- [ ] Criar Tela de Login e Autenticação.
- [ ] Desenvolver Dashboard Principal com Logs em Tempo Real (WebSocket).
- [ ] Criar Painel de Configuração de API e Baleias.
- [ ] Implementar Botão de Pânico (Kill Switch) e Status do Sistema.

## Fase 6: Testes e Otimização
- [ ] Realizar testes de carga e latência.
- [ ] Otimizar queries de banco de dados e conexões WebSocket.
- [ ] Implementar tratamento de erros robusto e logs detalhados.

## Fase 7: Deploy e Documentação Final
- [ ] Preparar scripts de deploy (Docker/PM2).
- [ ] Finalizar documentação técnica e manual do usuário.
- [ ] **Marketing**: Criar README.md vendedor (Copywriting, Badges, Screenshots).

## Fase 8: Analytics e Inteligência
- [ ] Implementar histórico de transações por baleia (Placar de Ganhos/Perdas).
- [ ] Sugerir automaticamente baleias com melhor performance.
