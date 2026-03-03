# 💻 GUIA PRÁTICO: Usando o Módulo de Análise Técnica

## 1. Como o PriceTrackerService Funciona

### Inicialização Automática
```typescript
// No WatcherService, quando um trade é detectado:
private priceTrackerService: PriceTrackerService; // Injetado

private async validateAndProcessTrade(trade: any, whale: Whale) {
  const tradePrice = parseFloat(trade.price); // Ex: 0.32

  // Adiciona o preço ao tracker
  this.priceTrackerService.addPrice(tradePrice);
  // ↓ Internamente cria candles de 1 minuto automaticamente
}
```

### Consultando Dados
```typescript
// Obter o preço mais recente
const latestPrice = this.priceTrackerService.getLatestPrice(); // 0.35

// Obter a máxima dos últimos 60 segundos
const recentHigh = this.priceTrackerService.getRecentHigh(60); // 0.37

// Obter os últimos 20 preços
const prices = this.priceTrackerService.getRecentPrices(20);
// [0.30, 0.305, 0.31, ..., 0.35]

// Obter os candles de 1 minuto
const candles = this.priceTrackerService.getCandles();
// [
//   { timestamp: 1234567890000, open: 0.30, high: 0.315, low: 0.30, close: 0.31, volume: 5 },
//   { timestamp: 1234567950000, open: 0.31, high: 0.33, low: 0.31, close: 0.325, volume: 8 },
//   ...
// ]
```

---

## 2. Cálculos Técnicos - Exemplos Reais

### RSI em Ação

#### Cenário 1: Mercado em Alta Forte (Overbought)
```typescript
const priceSequence = [
  0.30, 0.305, 0.31, 0.315, 0.32, 0.325, 0.33, 0.335, 0.34, 0.345,
  0.35, 0.355, 0.36, 0.365, 0.37, 0.375, 0.38, 0.385, 0.39, 0.395,
];

const rsi = technicalService.calculateRSI(priceSequence, 14);
console.log(rsi); // ≈ 95 (RSI muito alto!)

if (rsi > 70) {
  console.log("⚠️  OVERBOUGHT - Mercado sobrecomprado!");
  console.log("🛑 Sistema aguardará um PULLBACK antes de entrar");
}
```

#### Cenário 2: Mercado em Queda (Oversold)
```typescript
const downtrend = [
  0.40, 0.395, 0.39, 0.385, 0.38, 0.375, 0.37, 0.365, 0.36, 0.355,
  0.35, 0.345, 0.34, 0.335, 0.33, 0.325, 0.32, 0.315, 0.31, 0.305,
];

const rsi = technicalService.calculateRSI(downtrend, 14);
console.log(rsi); // ≈ 8 (RSI muito baixo!)

if (rsi < 30) {
  console.log("📉 OVERSOLD - Mercado sobrevendido!");
  console.log("✅ Possível reversão iminente");
}
```

#### Cenário 3: Mercado Neutro (Ideal para Entrada)
```typescript
const neutral = [
  0.35, 0.351, 0.350, 0.352, 0.351, 0.353, 0.352, 0.351, 0.354, 0.353,
  0.352, 0.355, 0.354, 0.353, 0.356, 0.355, 0.354, 0.357, 0.356, 0.355,
];

const rsi = technicalService.calculateRSI(neutral, 14);
console.log(rsi); // ≈ 50 (RSI neutro!)

if (rsi > 30 && rsi < 70) {
  console.log("✅ RSI NEUTRO - Condição ideal para entrada!");
}
```

### SMA - Suporte Dinâmico

```typescript
const prices = [
  0.30, 0.305, 0.31, 0.315, 0.32, 0.325, 0.33, 0.335, 0.34, 0.345,
  0.35, 0.355, 0.36, 0.365, 0.37, 0.375, 0.38, 0.385, 0.39, 0.395,
  0.40, 0.405, 0.41, 0.415, 0.42, 0.425, 0.43, 0.435, 0.44, 0.445,
];

const sma20 = technicalService.calculateSMA(prices, 20);
console.log(sma20); // ≈ 0.38

// Interpretação:
// Se preço cair para 0.36, mas SMA está em 0.38:
// → Preço está ACIMA da SMA (suporte dinâmico)
// → Tendência ainda é de alta
// → Bom ponto para entrar em pullback
```

### Detecção de Pullback

```typescript
// Simulando um movimento: subida forte depois queda controlada
const prices = [
  0.30, 0.32, 0.34, 0.36, 0.38, 0.39, 0.40, // SUBIDA
  0.39, 0.38, 0.37, 0.36, 0.35, 0.36, 0.37, 0.365, // PULLBACK
];

const currentPrice = 0.38; // Preço atual

const { isPullback, pullbackPercentage } = technicalService.detectPullback(
  currentPrice,
  prices,
  20,   // SMA window
  3,    // Min pullback %
  5,    // Max pullback %
);

console.log(pullbackPercentage); // ≈ 5.0 (5% abaixo do topo de 0.40)
console.log(isPullback);         // true (está no range ideal!)

if (isPullback) {
  console.log("🎯 PULLBACK DETECTADO - Condição ideal de entrada!");
  console.log(`   Retração: ${pullbackPercentage.toFixed(2)}% (dentro do range 3-5%)`);
}
```

---

## 3. ExecutionDecisionEngine - Os 4 Pontos em Ação

### Exemplo Completo: Trade Aprovado

```typescript
const whale = {
  id: 1,
  name: "Baleia Trump",
  address: "0x123abc",
  maxSharePrice: 0.35,        // Ponto 2
  marketAgeLimitSec: 60,      // Ponto 1
  allowedAssets: "TRUMP,BTC,ETH", // Ponto 3
  betAmount: 100,
  targetProfitPct: 10,
  stopLossTimeout: 30,
  isEnabled: true,
};

// Trade detectado
const trade = {
  market_id: "mkt_trump_2024",
  taker: "0x123abc", // Endereço da baleia
  price: 0.32,       // Preço
  asset: "TRUMP",    // Ativo
};

// Dados calculados
const marketAge = 45; // 45 segundos (< 60 permitido)

// Preparar para validação
const marketData = {
  marketId: trade.market_id,
  marketAge: marketAge,
  currentPrice: parseFloat(trade.price),
  currentAsset: trade.asset,
};

// Executar os 4 pontos
const decision = executionDecisionEngine.shouldExecuteTrade(whale, marketData);

console.log(decision);
// {
//   shouldExecute: true,
//   reason: "[APROVADO] ✅ Baleia Trump - Todos os 4 pontos validados.",
//   logColor: "TEAL",
//   severity: "INFO",
//   technicalAnalysis: {
//     rsi: 52,
//     isOverbought: false,
//     isPullback: true,
//     pullbackPercentage: 4.2,
//     recentHigh: 0.40,
//     sma: 0.38,
//     currentPrice: 0.32
//   }
// }

if (decision.shouldExecute) {
  console.log("✅ Executar ordem de compra!");
  const logMsg = executionDecisionEngine.formatLogMessage(decision);
  console.log(`[${logMsg.type}] ${logMsg.message}`);
  // Output: [ANALYSIS] [APROVADO] ✅ Baleia Trump...
}
```

### Exemplo: Rejeição no Ponto 1 (Timing)

```typescript
const marketAge = 120; // 120 segundos (> 60 permitido) ❌

const decision = executionDecisionEngine.shouldExecuteTrade(whale, {
  marketId: "mkt_001",
  marketAge: 120,
  currentPrice: 0.32,
  currentAsset: "TRUMP",
});

console.log(decision);
// {
//   shouldExecute: false,
//   reason: "[PONTO 1 - TIMING] ❌ Mercado muito antigo (120.0s > 60s)",
//   logColor: "ORANGE",
//   severity: "WARNING"
// }

// Sistema rejeita imediatamente e não valida os outros 3 pontos
console.log("❌ Trade rejeitado no Ponto 1");
```

### Exemplo: Rejeição no Ponto 4 (RSI Sobrecomprado)

```typescript
// Simular preços em forte ascensão (RSI > 75)
for (let i = 0; i < 30; i++) {
  priceTrackerService.addPrice(0.30 + i * 0.01); // Subida agressiva
}

const decision = executionDecisionEngine.shouldExecuteTrade(whale, {
  marketId: "mkt_001",
  marketAge: 30,
  currentPrice: 0.40,     // Preço muito alto
  currentAsset: "TRUMP",
});

console.log(decision);
// {
//   shouldExecute: false,
//   reason: "[PONTO 4 - TÉCNICO] ⏸️ Aguardando pullback (RSI 85.2 > 75 e sem pullback em range)",
//   logColor: "ORANGE",
//   severity: "WARNING",
//   technicalAnalysis: {
//     rsi: 85.2,
//     isOverbought: true,
//     isPullback: false,
//     ...
//   }
// }

console.log("⏸️  Sistema aguarda pullback para 36-37¢ antes de entrar");
```

---

## 4. Integração Real no WatcherService

```typescript
// No watcher.service.ts
private async validateAndProcessTrade(trade: any, whale: Whale) {
  const tradePrice = parseFloat(trade.price);

  // 1. Adicionar preço ao tracker
  this.priceTrackerService.addPrice(tradePrice);

  // 2. Buscar dados do mercado
  const marketDataUrl = `${this.POLYMARKET_API_URL}/sampling-simplified-markets/${trade.market_id}`;
  const response = await firstValueFrom(this.httpService.get(marketDataUrl));
  const marketData = response.data;

  // 3. Calcular idade do mercado
  const marketStartTime = new Date(marketData.start_time_iso);
  const currentTime = new Date();
  const marketAgeSec = (currentTime.getTime() - marketStartTime.getTime()) / 1000;

  // 4. Preparar dados para validação
  const validationData = {
    marketId: trade.market_id,
    marketAge: marketAgeSec,
    currentPrice: tradePrice,
    currentAsset: trade.asset || 'UNKNOWN',
  };

  // 5. Validar com ExecutionDecisionEngine (4 pontos!)
  const decision = this.executionDecisionEngine.shouldExecuteTrade(whale, validationData);

  // 6. Formatar log para Frontend
  const logMessage = this.executionDecisionEngine.formatLogMessage(decision);

  this.logger.log(`[${logMessage.type}] ${logMessage.message}`);
  // Output: [ANALYSIS] [APROVADO] ✅ Baleia Trump - Todos os 4 pontos...
  // Output: [ABORT] [PONTO 2 - PREÇO] ❌ Preço acima do limite...

  // 7. Se rejeitado, sair
  if (!decision.shouldExecute) {
    return;
  }

  // 8. Executar ordem
  const executedOrder = await this.executionService.executeOrder(trade, whale, 'buy');

  // 9. Monitorar saída
  if (executedOrder) {
    this.exitStrategyService.monitorPosition(trade, whale, tradePrice);
  }
}
```

---

## 5. Logs Estruturados para o Frontend

### Padrão de Resposta

```typescript
const logMessage = executionDecisionEngine.formatLogMessage(decision);

// APROVADO (TEAL)
{
  type: "ANALYSIS",
  color: "#06777F",
  message: "[APROVADO] ✅ Baleia Trump - Todos os 4 pontos validados...",
  timestamp: "2026-03-03T10:30:45.123Z"
}

// REJEITADO (ORANGE)
{
  type: "ABORT",
  color: "#FB4629",
  message: "[PONTO 4 - TÉCNICO] ⏸️ Aguardando pullback (RSI 78 > 75)...",
  timestamp: "2026-03-03T10:30:46.456Z"
}
```

### Como Renderizar no Frontend React

```jsx
function TradeLog({ logMessage }) {
  const bgColor = logMessage.color === "#06777F" ? "bg-teal-900" : "bg-red-900";

  return (
    <div className={`${bgColor} text-white p-4 rounded`}>
      <div className="flex justify-between">
        <span className="font-bold">[{logMessage.type}]</span>
        <span className="text-xs opacity-70">{logMessage.timestamp}</span>
      </div>
      <p className="mt-2">{logMessage.message}</p>
    </div>
  );
}
```

---

## 6. Testando Manualmente

### Script de Teste

```typescript
// Em um arquivo de teste ou no terminal NestJS

const prices = [0.30, 0.305, 0.31, ..., 0.40]; // 20+ preços

// Teste RSI
console.log("🧪 Teste RSI:");
const rsi = technicalService.calculateRSI(prices, 14);
console.log(`   RSI: ${rsi.toFixed(2)}`);

// Teste SMA
console.log("🧪 Teste SMA:");
const sma = technicalService.calculateSMA(prices, 20);
console.log(`   SMA20: ${sma.toFixed(4)}`);

// Teste Pullback
console.log("🧪 Teste Pullback:");
const { isPullback, pullbackPercentage } = technicalService.detectPullback(
  0.38,
  prices,
);
console.log(`   Pullback: ${isPullback ? "SIM" : "NÃO"} (${pullbackPercentage.toFixed(2)}%)`);

// Teste DecisionEngine
console.log("🧪 Teste DecisionEngine:");
const decision = executionDecisionEngine.shouldExecuteTrade(whale, marketData);
console.log(`   Should Execute: ${decision.shouldExecute}`);
console.log(`   Reason: ${decision.reason}`);
```

---

## 📌 Resumo Rápido

| O que | Como |
|------|------|
| **Adicionar preço** | `priceTrackerService.addPrice(0.35)` |
| **Obter máxima** | `priceTrackerService.getRecentHigh()` |
| **Calcular RSI** | `technicalService.calculateRSI(prices, 14)` |
| **Detectar pullback** | `technicalService.detectPullback(price, prices)` |
| **Validar trade** | `executionDecisionEngine.shouldExecuteTrade(whale, market)` |
| **Formatar log** | `executionDecisionEngine.formatLogMessage(decision)` |

✅ **Tudo pronto para usar!**

