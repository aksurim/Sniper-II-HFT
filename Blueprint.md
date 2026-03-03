# Blueprint Técnico: Sniper II HFT (v1.0)

## 1. Visão Geral
O **Sniper II HFT** é um sistema de copy-trading de alta frequência projetado para a plataforma Polymarket. O objetivo é monitorar carteiras de "baleias" (investidores de grande volume) e replicar suas operações com latência mínima, aplicando filtros rigorosos de gerenciamento de risco e estratégias de saída automatizadas.

## 2. Stack Tecnológico

### 2.1 Backend (API & Engine)
*   **Framework**: NestJS (Node.js).
*   **Linguagem**: TypeScript (Strict Mode).
*   **ORM**: Prisma.
*   **Autenticação**: JWT + ActiveGuard (Controle de Licença).
*   **Comunicação Real-time**: WebSockets (Socket.io) para logs e monitoramento de mercado.
*   **Processamento**: Worker Threads (para isolamento de processos de bot por usuário).

### 2.2 Frontend (Dashboard)
*   **Framework**: React.
*   **Estilização**: Tailwind CSS.
*   **Paleta de Cores**:
    *   Principal: `#06777F` (Teal)
    *   Destaque/Alerta: `#FB4629` (Orange)
    *   Fundo: Dark Mode (Padrão HFT)
*   **UX**: Scroll infinito para logs, feedback visual imediato.

### 2.3 Banco de Dados
*   **SGBD**: MySQL 8.0.
*   **Conexão**: `localhost` (para minimizar latência de rede).

## 3. Arquitetura de Dados (Schema Prisma)

A estrutura de dados foi projetada para suportar multi-tenancy e configuração granular por baleia.

```prisma
// Esquema de Banco de Dados Proposto

model User {
  id               Int       @id @default(autoincrement())
  email            String    @unique
  password         String
  isActive         Boolean   @default(true) // Kill Switch Administrativo (Licença)
  licenseExpiredAt DateTime?
  config           BotConfig?
  whales           Whale[]
  logs             Log[]
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt
}

model BotConfig {
  id                Int     @id @default(autoincrement())
  userId            Int     @unique
  user              User    @relation(fields: [userId], references: [id])
  polymarketApiKey  String  // API Key do Usuário
  polymarketSecret  String  // API Secret
  passphrase        String  // Passphrase da API
  proxyUrl          String? // Opcional: Rotação de IP
}

model Whale {
  id                 Int      @id @default(autoincrement())
  userId             Int
  user               User     @relation(fields: [userId], references: [id])
  address            String   // Endereço da carteira alvo (0x...)
  name               String?  // Apelido (ex: "Baleia Trump")
  maxSharePrice      Float    @default(0.35) // Filtro: Preço máximo de entrada (cents)
  marketAgeLimitSec  Int      @default(60)   // Filtro: Idade máxima do mercado (segundos)
  betAmount          Float    // Valor da aposta fixa por operação (USDC)
  targetProfitPct    Float    // Trigger de Venda: % de Lucro alvo
  stopLossTimeout    Int      @default(30)   // Trigger de Venda: Tempo máximo de hold (segundos)
  allowedAssets      String   // Filtro: Whitelist de ativos (ex: "BTC,ETH,TRUMP")
  isEnabled          Boolean  @default(true) // Toggle individual por baleia
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
}

model Log {
  id        Int      @id @default(autoincrement())
  userId    Int
  user      User     @relation(fields: [userId], references: [id])
  message   String   @db.Text
  type      String   // Enum: 'INFO', 'SUCCESS', 'CANCEL', 'CRITICAL'
  metadata  Json?    // Dados técnicos adicionais (ex: txHash, latency)
  createdAt DateTime @default(now())
}
```

## 4. Lógica de Negócio (The Sniper Logic)

O motor de execução opera em um ciclo contínuo de **Monitoramento -> Validação -> Execução -> Saída**.

### 4.1 Fase de Varredura (WhaleWatcher)
*   **Input**: WebSocket conectado ao endereço da baleia.
*   **Gatilho**: Detecção de uma transação de compra confirmada.
*   **Ação**: Extração imediata do `marketID`, `assetID` e `price`.

### 4.2 Fase de Validação (Gatekeeper)
Antes de emitir qualquer ordem, o sistema aplica filtros rígidos (Fail-Fast):
1.  **Check Ativo**: O `assetID` está na lista `allowedAssets` da baleia?
2.  **Check Timing**: `(CurrentTime - MarketStartTime) > whale.marketAgeLimitSec`?
    *   *Se SIM*: Aborta (Log: CANCEL - Market too old).
3.  **Check Preço**: `CurrentPrice > whale.maxSharePrice`?
    *   *Se SIM*: Aborta (Log: CANCEL - Price too high).

### 4.3 Fase de Execução (ExecutionEngine)
*   **Modo Simulação (Paper Trading)**:
    *   Registra a entrada no DB como "Virtual".
    *   Não interage com a API de escrita da Polymarket.
*   **Modo Real**:
    *   Assina a transação (EIP-712).
    *   Envia `POST /orders` para o Relayer da Polymarket.
    *   Prioridade: Latência Zero.

### 4.4 Fase de Saída (ExitStrategyService)
Assim que uma posição é aberta, o `ExitStrategyService` assume o controle com prioridade máxima de CPU.
*   **Monitoramento**: Polling de preço a cada 500ms (ou via WS se disponível).
*   **Condição de Lucro**: `CurrentPrice >= EntryPrice * (1 + targetProfitPct)`.
*   **Condição de Timeout**: `TimeElapsed >= stopLossTimeout`.
*   **Ação**: Venda a Mercado (Market Order) imediata para liquidar a posição.

## 5. Interface do Usuário (Frontend Specs)

### 5.1 Tela de Logs (Live Feed)
Deve apresentar um feed de atividades com codificação de cores para leitura rápida:
*   🔵 **[INFO]**: Status do sistema, conexões WS.
*   🟢 **[SUCCESS]**: Ordens executadas, Lucro realizado.
*   🟡 **[CANCEL]**: Filtros acionados (ex: "Preço 0.38 > Limite 0.35").
*   🔴 **[CRITICAL]**: Erros de API, Timeout de venda, Falha de conexão.

### 5.2 Painel de Configuração
*   Formulário para inserção de API Keys (Polymarket).
*   Gerenciamento de Baleias (CRUD): Adicionar/Remover endereços e configurar parâmetros individuais (Limites, Assets).

### 5.3 Admin Panel (Super User)
*   Lista de todos os usuários.
*   **Master Toggle**: Botão para ativar/desativar o campo `isActive` de um usuário (Kill Switch).

## 6. Integrações Externas (Polymarket API)
*   **Base URL**: `https://clob.polymarket.com`
*   **Endpoints Críticos**:
    *   `POST /orders`: Envio de ordens.
    *   `GET /sampling-simplified-markets`: Obtenção de metadados do mercado (StartTime).
*   **Autenticação**: Assinatura EIP-712 (Ethereum).

## 7. Requisitos Não Funcionais
*   **Performance**: O sistema deve ser otimizado para milissegundos. Uso de `localhost` para DB.
*   **Segurança**: As API Secrets devem ser armazenadas de forma segura (considerar criptografia no banco).
*   **Estabilidade**: O sistema deve recuperar-se automaticamente de desconexões de WebSocket.
*   **Isolamento**: Cada bot de usuário deve rodar de forma independente para evitar gargalos (Worker Threads).
