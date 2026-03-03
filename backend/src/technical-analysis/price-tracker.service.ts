import { Injectable, Logger } from '@nestjs/common';

/**
 * Interface para armazenar dados de candle de 1 minuto
 */
export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/**
 * Interface para armazenar dados de preço
 */
export interface PriceData {
  timestamp: number;
  price: number;
}

/**
 * Interface para resultado de análise técnica
 */
export interface TechnicalAnalysisResult {
  rsi: number;
  isOverbought: boolean;
  isOversold: boolean;
  isPullback: boolean;
  pullbackPercentage: number;
  recentHigh: number;
  sma: number;
  currentPrice: number;
}

/**
 * PriceTrackerService
 * Mantém um buffer circular de preços e candles para análise offline
 * - Últimos 60 preços (1 por segundo)
 * - Últimos 15 candles de 1 minuto
 */
@Injectable()
export class PriceTrackerService {
  private readonly logger = new Logger(PriceTrackerService.name);

  // Buffer circular de preços (últimos 60 segundos)
  private priceBuffer: PriceData[] = [];
  private readonly MAX_PRICE_BUFFER = 60;

  // Buffer de candles (últimos 15 minutos)
  private candleBuffer: Candle[] = [];
  private readonly MAX_CANDLE_BUFFER = 15;

  // Último timestamp de candle criado
  private lastCandleTimestamp: number = 0;
  private currentCandle: Partial<Candle> | null = null;

  constructor() {
    this.logger.log('[PRICE TRACKER] Serviço inicializado com buffers circulares');
  }

  /**
   * Adiciona um novo preço ao buffer
   * Automaticamente cria candles de 1 minuto
   */
  addPrice(price: number, timestamp?: number): void {
    const ts = timestamp || Date.now();

    // Adicionar ao buffer de preços
    this.priceBuffer.push({ timestamp: ts, price });

    // Manter tamanho máximo do buffer
    if (this.priceBuffer.length > this.MAX_PRICE_BUFFER) {
      this.priceBuffer.shift();
    }

    // Criar/atualizar candle de 1 minuto
    this.updateCandle(ts, price);
  }

  /**
   * Atualiza ou cria um candle de 1 minuto
   */
  private updateCandle(timestamp: number, price: number): void {
    const currentMinute = Math.floor(timestamp / 60000) * 60000; // Timestamp do minuto atual

    // Se é um novo minuto, salvar o candle anterior
    if (this.lastCandleTimestamp !== currentMinute && this.currentCandle) {
      // Garantir que o candle tem todos os dados
      if (
        this.currentCandle.open !== undefined &&
        this.currentCandle.high !== undefined &&
        this.currentCandle.low !== undefined &&
        this.currentCandle.close !== undefined
      ) {
        this.candleBuffer.push({
          timestamp: this.lastCandleTimestamp,
          open: this.currentCandle.open,
          high: this.currentCandle.high,
          low: this.currentCandle.low,
          close: this.currentCandle.close,
          volume: this.currentCandle.volume || 0,
        });

        // Manter tamanho máximo do buffer
        if (this.candleBuffer.length > this.MAX_CANDLE_BUFFER) {
          this.candleBuffer.shift();
        }
      }

      // Iniciar novo candle
      this.currentCandle = {
        timestamp: currentMinute,
        open: price,
        high: price,
        low: price,
        close: price,
        volume: 0,
      };
      this.lastCandleTimestamp = currentMinute;
    } else if (!this.currentCandle) {
      // Inicializar candle na primeira vez
      this.currentCandle = {
        timestamp: currentMinute,
        open: price,
        high: price,
        low: price,
        close: price,
        volume: 0,
      };
      this.lastCandleTimestamp = currentMinute;
    } else {
      // Atualizar candle atual
      if (this.currentCandle.high === undefined || price > this.currentCandle.high) {
        this.currentCandle.high = price;
      }
      if (this.currentCandle.low === undefined || price < this.currentCandle.low) {
        this.currentCandle.low = price;
      }
      this.currentCandle.close = price;
    }
  }

  /**
   * Retorna os últimos N preços
   */
  getRecentPrices(count: number): number[] {
    return this.priceBuffer
      .slice(Math.max(0, this.priceBuffer.length - count))
      .map(p => p.price);
  }

  /**
   * Retorna os candles armazenados
   */
  getCandles(): Candle[] {
    return [...this.candleBuffer];
  }

  /**
   * Retorna o preço mais recente
   */
  getLatestPrice(): number | null {
    if (this.priceBuffer.length === 0) return null;
    return this.priceBuffer[this.priceBuffer.length - 1].price;
  }

  /**
   * Retorna a máxima recente (últimos N preços)
   */
  getRecentHigh(windowSize: number = this.priceBuffer.length): number | null {
    if (this.priceBuffer.length === 0) return null;
    const recentPrices = this.getRecentPrices(windowSize);
    return Math.max(...recentPrices);
  }

  /**
   * Retorna a mínima recente (últimos N preços)
   */
  getRecentLow(windowSize: number = this.priceBuffer.length): number | null {
    if (this.priceBuffer.length === 0) return null;
    const recentPrices = this.getRecentPrices(windowSize);
    return Math.min(...recentPrices);
  }

  /**
   * Limpa os buffers (útil para testes)
   */
  clear(): void {
    this.priceBuffer = [];
    this.candleBuffer = [];
    this.currentCandle = null;
    this.lastCandleTimestamp = 0;
    this.logger.log('[PRICE TRACKER] Buffers limpos');
  }

  /**
   * Retorna quantidade de preços armazenados
   */
  getPriceCount(): number {
    return this.priceBuffer.length;
  }

  /**
   * Retorna quantidade de candles armazenados
   */
  getCandleCount(): number {
    return this.candleBuffer.length;
  }
}

