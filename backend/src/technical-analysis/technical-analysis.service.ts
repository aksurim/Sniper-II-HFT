import { Injectable, Logger } from '@nestjs/common';
import { PriceTrackerService, TechnicalAnalysisResult } from './price-tracker.service';

/**
 * TechnicalAnalysisService
 * Implementa análise técnica pura (RSI, SMA, Pullback)
 * Todas as funções são puras e não dependem de APIs externas
 */
@Injectable()
export class TechnicalAnalysisService {
  private readonly logger = new Logger(TechnicalAnalysisService.name);

  constructor(private priceTrackerService: PriceTrackerService) {
    this.logger.log('[TECHNICAL ANALYSIS] Serviço inicializado');
  }

  /**
   * Calcula o RSI (Relative Strength Index) com 14 períodos
   *
   * Fórmula:
   * RSI = 100 - (100 / (1 + (MédiaAltas / MédiasBaixas)))
   *
   * Interpretação:
   * - RSI > 70: Overbought (Sobrecomprado)
   * - RSI < 30: Oversold (Sobrevendido)
   * - 30-70: Neutro
   */
  calculateRSI(prices: number[], period: number = 14): number | null {
    if (prices.length < period + 1) {
      return null; // Não há dados suficientes
    }

    // Calcular mudanças de preço
    const changes: number[] = [];
    for (let i = 1; i < prices.length; i++) {
      changes.push(prices[i] - prices[i - 1]);
    }

    // Separar ganhos e perdas
    const gains = changes.map(change => (change > 0 ? change : 0));
    const losses = changes.map(change => (change < 0 ? Math.abs(change) : 0));

    // Média móvel suavizada (Wilder's Smoothing)
    let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
    let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

    // Aplicar suavização para o restante dos períodos
    for (let i = period; i < changes.length; i++) {
      avgGain = (avgGain * (period - 1) + gains[i]) / period;
      avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
    }

    // Evitar divisão por zero
    if (avgLoss === 0) {
      return avgGain === 0 ? 50 : 100;
    }

    // Calcular RSI
    const rs = avgGain / avgLoss;
    const rsi = 100 - (100 / (1 + rs));

    return Math.round(rsi * 100) / 100; // Arredondar para 2 casas decimais
  }

  /**
   * Calcula a Média Móvel Simples (SMA)
   *
   * Fórmula:
   * SMA = Soma dos últimos N preços / N
   */
  calculateSMA(prices: number[], period: number): number | null {
    if (prices.length < period) {
      return null;
    }

    const recentPrices = prices.slice(Math.max(0, prices.length - period));
    const sum = recentPrices.reduce((a, b) => a + b, 0);
    return Math.round((sum / recentPrices.length) * 10000) / 10000;
  }

  /**
   * Detecta um Pullback (retração de preço)
   *
   * Um pullback é confirmado se:
   * 1. Preço atual < Máxima recente (retração)
   * 2. Preço atual > SMA20 (suporte dinâmico)
   * 3. Retração está entre 3% a 5% da máxima recente
   *
   * Retorna:
   * - isPullback: true se condições atendidas
   * - pullbackPercentage: % de retração em relação à máxima
   */
  detectPullback(
    currentPrice: number,
    prices: number[],
    smaWindow: number = 20,
    minPullbackPct: number = 3,
    maxPullbackPct: number = 5,
  ): { isPullback: boolean; pullbackPercentage: number } {
    // Obter máxima recente
    const recentHigh = Math.max(...prices);

    // Calcular SMA como suporte dinâmico
    const sma = this.calculateSMA(prices, smaWindow);

    // Validar condições
    const isPullback =
      currentPrice < recentHigh && // Preço abaixo da máxima
      sma !== null &&
      currentPrice > sma && // Preço acima da SMA
      currentPrice < recentHigh; // Confirmação de retração

    // Calcular percentual de retração
    const pullbackPercentage = ((recentHigh - currentPrice) / recentHigh) * 100;
    const isPullbackInRange =
      isPullback &&
      pullbackPercentage >= minPullbackPct &&
      pullbackPercentage <= maxPullbackPct;

    return {
      isPullback: isPullbackInRange,
      pullbackPercentage: Math.round(pullbackPercentage * 100) / 100,
    };
  }

  /**
   * Realiza análise técnica completa
   * Combina RSI, SMA e detecção de pullback
   */
  analyzeTechnicals(currentPrice: number): TechnicalAnalysisResult | null {
    const prices = this.priceTrackerService.getRecentPrices(60);

    if (prices.length === 0) {
      return null; // Sem dados
    }

    // Calcular indicadores
    const rsi = this.calculateRSI(prices, 14);
    const sma = this.calculateSMA(prices, 20);
    const recentHigh = Math.max(...prices);
    const pullbackData = this.detectPullback(currentPrice, prices);

    if (rsi === null || sma === null) {
      return null;
    }

    return {
      rsi,
      isOverbought: rsi > 70,
      isOversold: rsi < 30,
      isPullback: pullbackData.isPullback,
      pullbackPercentage: pullbackData.pullbackPercentage,
      recentHigh,
      sma,
      currentPrice,
    };
  }

  /**
   * Determina se o mercado está em condições ideais para entrada
   *
   * Condições ideais:
   * 1. RSI entre 30-70 (não extremo)
   * 2. Preço em pullback (3-5% da máxima)
   * 3. OU RSI < 50 (ascendente mas não sobrecomprado)
   */
  isIdealConditionForEntry(analysis: TechnicalAnalysisResult): boolean {
    const isNeutralRSI = !analysis.isOverbought && !analysis.isOversold;
    const isInPullback = analysis.isPullback;
    const isEarlyBullish = analysis.rsi < 50 && !analysis.isOversold;

    return isNeutralRSI && (isInPullback || isEarlyBullish);
  }

  /**
   * Verifica se deve aguardar um pullback
   * Retorna true se: RSI > 75 E não está em pullback
   */
  shouldWaitForPullback(analysis: TechnicalAnalysisResult): boolean {
    return analysis.rsi > 75 && !analysis.isPullback;
  }

  /**
   * Gera uma descrição legível da análise (para logs)
   */
  describeAnalysis(analysis: TechnicalAnalysisResult): string {
    const rsiStatus = analysis.isOverbought ? 'Sobrecomprado' : analysis.isOversold ? 'Sobrevendido' : 'Neutro';
    const pullbackStatus = analysis.isPullback ? `Em pullback (${analysis.pullbackPercentage.toFixed(2)}%)` : 'Sem pullback';

    return (
      `RSI: ${analysis.rsi.toFixed(2)} (${rsiStatus}) | ` +
      `SMA20: ${analysis.sma.toFixed(4)} | ` +
      `Preço: ${analysis.currentPrice.toFixed(4)} | ` +
      `Máxima: ${analysis.recentHigh.toFixed(4)} | ` +
      `${pullbackStatus}`
    );
  }
}

