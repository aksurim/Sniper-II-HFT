import { Injectable, Logger } from '@nestjs/common';
import { Whale } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface SimulatedTrade {
  id: string;
  whaleId: number;
  whaleName: string;
  marketId: string;
  entryPrice: number;
  betAmount: number;
  timestamp: Date;
  status: 'OPEN' | 'CLOSED';
  exitPrice?: number;
  profitLoss?: number;
  profitLossPct?: number;
}

export interface WhaleSimulationStats {
  whaleId: number;
  whaleName: string;
  totalTrades: number;
  closedTrades: number;
  openTrades: number;
  totalProfit: number;
  averageReturn: number;
  winRate: number;
  bestTrade?: number;
  worstTrade?: number;
  recommendation: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'POOR';
}

@Injectable()
export class PaperTradingService {
  private readonly logger = new Logger(PaperTradingService.name);

  // Organizado por whaleId para isolamento
  private simulatedTradesByWhale: Map<number, SimulatedTrade[]> = new Map();

  constructor(private prisma: PrismaService) {
    this.logger.log('[PAPER TRADING] Serviço inicializado com isolamento por baleia');
  }

  /**
   * Simula uma compra (Paper Trading) - Isolada por baleia
   */
  async simulateBuy(
    whale: Whale,
    marketId: string,
    entryPrice: number,
  ): Promise<SimulatedTrade> {
    const tradeId = `PAPER_${Date.now()}_${marketId}_${whale.id}`;

    const simulatedTrade: SimulatedTrade = {
      id: tradeId,
      whaleId: whale.id,
      whaleName: whale.name || `Whale_${whale.id}`,
      marketId,
      entryPrice,
      betAmount: whale.betAmount,
      timestamp: new Date(),
      status: 'OPEN',
    };

    // Adicionar à lista específica da baleia
    if (!this.simulatedTradesByWhale.has(whale.id)) {
      this.simulatedTradesByWhale.set(whale.id, []);
    }
    this.simulatedTradesByWhale.get(whale.id)!.push(simulatedTrade);

    this.logger.log(
      `[PAPER TRADING] Baleia "${whale.name}" - Compra simulada a ${entryPrice} USDC (ID: ${tradeId})`,
    );

    return simulatedTrade;
  }

  /**
   * Simula uma venda e calcula P&L
   */
  async simulateSell(
    tradeId: string,
    exitPrice: number,
  ): Promise<SimulatedTrade | null> {
    // Procurar o trade em todas as baleias
    for (const [whaleId, trades] of this.simulatedTradesByWhale.entries()) {
      const tradeIndex = trades.findIndex((t) => t.id === tradeId);

      if (tradeIndex !== -1) {
        const trade = trades[tradeIndex];

        if (trade.status === 'CLOSED') {
          this.logger.warn(`[PAPER TRADING] Trade já foi fechado: ${tradeId}`);
          return null;
        }

        // Calcular P&L
        const profitLoss = (exitPrice - trade.entryPrice) * trade.betAmount;
        const profitLossPct =
          ((exitPrice - trade.entryPrice) / trade.entryPrice) * 100;

        const closedTrade: SimulatedTrade = {
          ...trade,
          status: 'CLOSED',
          exitPrice,
          profitLoss,
          profitLossPct,
        };

        trades[tradeIndex] = closedTrade;

        this.logger.log(
          `[PAPER TRADING] Baleia "${trade.whaleName}" - Venda simulada | P&L: ${profitLoss.toFixed(2)} USDC (${profitLossPct.toFixed(2)}%)`,
        );

        return closedTrade;
      }
    }

    this.logger.warn(`[PAPER TRADING] Trade não encontrado: ${tradeId}`);
    return null;
  }

  /**
   * Retorna TODAS as trades de uma baleia específica
   */
  getWhaleTradeHistory(whaleId: number): SimulatedTrade[] {
    return this.simulatedTradesByWhale.get(whaleId) || [];
  }

  /**
   * Retorna trades ABERTAS de uma baleia
   */
  getWhaleOpenTrades(whaleId: number): SimulatedTrade[] {
    return (this.simulatedTradesByWhale.get(whaleId) || []).filter(
      (t) => t.status === 'OPEN',
    );
  }

  /**
   * Calcula estatísticas INDIVIDUAIS por baleia
   * ⭐ FUNÇÃO CHAVE: Compara desempenho entre baleias
   */
  getWhaleStatistics(whaleId: number, whaleName?: string): WhaleSimulationStats {
    const trades = this.simulatedTradesByWhale.get(whaleId) || [];
    const closedTrades = trades.filter((t) => t.status === 'CLOSED');

    if (closedTrades.length === 0) {
      return {
        whaleId,
        whaleName: whaleName || `Whale_${whaleId}`,
        totalTrades: trades.length,
        closedTrades: 0,
        openTrades: trades.length,
        totalProfit: 0,
        averageReturn: 0,
        winRate: 0,
        recommendation: 'POOR',
      };
    }

    const totalProfit = closedTrades.reduce(
      (sum, t) => sum + (t.profitLoss || 0),
      0,
    );
    const wins = closedTrades.filter((t) => (t.profitLoss || 0) > 0).length;
    const bestTrade = Math.max(
      ...closedTrades.map((t) => t.profitLoss || 0),
    );
    const worstTrade = Math.min(
      ...closedTrades.map((t) => t.profitLoss || 0),
    );

    const winRate = (wins / closedTrades.length) * 100;
    const averageReturn = totalProfit / closedTrades.length;

    // Recomendação baseada em performance
    let recommendation: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'POOR' = 'POOR';
    if (winRate >= 70 && averageReturn > 0) {
      recommendation = 'EXCELLENT';
    } else if (winRate >= 60 && averageReturn > 0) {
      recommendation = 'GOOD';
    } else if (winRate >= 50 && averageReturn > 0) {
      recommendation = 'AVERAGE';
    }

    return {
      whaleId,
      whaleName: whaleName || `Whale_${whaleId}`,
      totalTrades: trades.length,
      closedTrades: closedTrades.length,
      openTrades: trades.filter((t) => t.status === 'OPEN').length,
      totalProfit: Math.round(totalProfit * 100) / 100,
      averageReturn: Math.round(averageReturn * 100) / 100,
      winRate: Math.round(winRate * 100) / 100,
      bestTrade,
      worstTrade,
      recommendation,
    };
  }

  /**
   * Compara performance de TODAS as baleias
   * ⭐ Útil para decidir qual ativar em modo real
   */
  getAllWhalesStatistics(): WhaleSimulationStats[] {
    const stats: WhaleSimulationStats[] = [];

    for (const [whaleId, trades] of this.simulatedTradesByWhale.entries()) {
      if (trades.length > 0) {
        const firstTrade = trades[0];
        const stat = this.getWhaleStatistics(whaleId, firstTrade.whaleName);
        stats.push(stat);
      }
    }

    // Ordenar por recomendação e lucro total
    return stats.sort((a, b) => {
      const recommendationOrder = {
        EXCELLENT: 4,
        GOOD: 3,
        AVERAGE: 2,
        POOR: 1,
      };
      const recDiff =
        recommendationOrder[b.recommendation] -
        recommendationOrder[a.recommendation];
      if (recDiff !== 0) return recDiff;
      return b.totalProfit - a.totalProfit;
    });
  }

  /**
   * Retorna relatório de simulação (útil para dashboard)
   */
  getSimulationReport() {
    const allStats = this.getAllWhalesStatistics();
    const totalSimulatedTrades = Array.from(
      this.simulatedTradesByWhale.values(),
    ).reduce((sum, trades) => sum + trades.length, 0);

    const totalSimulatedProfit = allStats.reduce(
      (sum, stat) => sum + stat.totalProfit,
      0,
    );

    return {
      totalWhalesMonitored: allStats.length,
      totalSimulatedTrades,
      totalSimulatedProfit: Math.round(totalSimulatedProfit * 100) / 100,
      whaleStats: allStats,
      recommendedForRealMode: allStats
        .filter((s) => s.recommendation === 'EXCELLENT' || s.recommendation === 'GOOD')
        .map((s) => ({
          whaleId: s.whaleId,
          whaleName: s.whaleName,
          winRate: s.winRate,
          totalProfit: s.totalProfit,
        })),
    };
  }

  /**
   * Limpa histórico de uma baleia (para resetar testes)
   */
  resetWhaleHistory(whaleId: number): void {
    this.simulatedTradesByWhale.delete(whaleId);
    this.logger.log(`[PAPER TRADING] Histórico da baleia ${whaleId} resetado`);
  }

  /**
   * Limpa TODO o histórico de simulação
   */
  resetAll(): void {
    this.simulatedTradesByWhale.clear();
    this.logger.log(`[PAPER TRADING] TODO o histórico de simulação foi resetado`);
  }
}

