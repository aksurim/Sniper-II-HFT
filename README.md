# Sniper II HFT

## Visão Geral
O **Sniper II HFT** é um bot de copy-trading de alta frequência (HFT) projetado para operar na plataforma Polymarket. O sistema monitora "baleias" (grandes investidores) e replica suas operações com base em regras estritas de tempo e preço, visando lucro rápido e minimização de riscos.

## Arquitetura
- **Backend**: NestJS (TypeScript) com arquitetura modular.
- **Frontend**: React com Tailwind CSS.
- **Banco de Dados**: MySQL 8.0 com Prisma ORM.
- **Comunicação**: WebSocket para monitoramento em tempo real e REST para execução de ordens.

## Funcionalidades Principais
- **Copy-Trading de Baleias**: Monitoramento de múltiplos endereços.
- **Filtros de Entrada**: Validação por idade do mercado e teto de preço.
- **Estratégia de Saída**: Venda automática por lucro alvo ou timeout.
- **Modo Simulação**: Teste de estratégias sem risco financeiro.
- **Kill Switch**: Controle administrativo para desativação remota.

## Configuração
Consulte o arquivo `Blueprint.md` para detalhes técnicos e `Check_list.md` para o roteiro de desenvolvimento.
