import { Injectable, Logger } from '@nestjs/common';
import { Whale } from '@prisma/client';
import { TechnicalAnalysisService } from './technical-analysis.service';
import { TechnicalAnalysisResult } from './price-tracker.service';

/**
 * Resultado de decisão de execução
 */
export interface ExecutionDecision {
  shouldExecute: boolean;
  reason: string;
  logColor: 'TEAL' | 'ORANGE'; // TEAL = análise, ORANGE = abort
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  technicalAnalysis?: TechnicalAnalysisResult;
}

/**
 * ExecutionDecisionEngine
 * Decision Engine que valida os 4 pontos de controle antes de executar uma ordem
 *
 * Fluxo de Validação:
 * Ponto 1 (Timing): marketAge <= whale.marketAgeLimitSec
 * Ponto 2 (Price): sharePrice <= whale.maxSharePrice
 * Ponto 3 (Asset): asset está em whale.allowedAssets
 * Ponto 4 (Technical): RSI e Pullback validation
 */
@Injectable()
export class ExecutionDecisionEngine {
  private readonly logger = new Logger(ExecutionDecisionEngine.name);

  constructor(private technicalAnalysisService: TechnicalAnalysisService) {
    this.logger.log('[EXECUTION ENGINE] Motor de decisão inicializado');
  }

  /**
   * Valida todos os 4 pontos de controle
   * Retorna decisão final de execução
   */
  shouldExecuteTrade(
    whaleData: Whale,
    marketData: {
      marketId: string;
      marketAge: number; // em segundos
      currentPrice: number;
      currentAsset: string;
    },
  ): ExecutionDecision {
    // Ponto 1: Validação de Timing (Idade do Mercado)
    if (marketData.marketAge > whaleData.marketAgeLimitSec) {
      return {
        shouldExecute: false,
        reason: `[PONTO 1 - TIMING] ❌ Mercado muito antigo (${marketData.marketAge.toFixed(1)}s > ${whaleData.marketAgeLimitSec}s)`,
        logColor: 'ORANGE',
        severity: 'WARNING',
      };
    }

    this.logger.log(
      `[PONTO 1 - TIMING] ✅ Tempo OK: ${marketData.marketAge.toFixed(1)}s <= ${whaleData.marketAgeLimitSec}s`,
    );

    // Ponto 2: Validação de Preço
    if (marketData.currentPrice > whaleData.maxSharePrice) {
      return {
        shouldExecute: false,
        reason: `[PONTO 2 - PREÇO] ❌ Preço acima do limite (${marketData.currentPrice.toFixed(4)} > ${whaleData.maxSharePrice})`,
        logColor: 'ORANGE',
        severity: 'WARNING',
      };
    }

    this.logger.log(
      `[PONTO 2 - PREÇO] ✅ Preço OK: ${marketData.currentPrice.toFixed(4)} <= ${whaleData.maxSharePrice}`,
    );

    // Ponto 3: Validação de Asset (Whitelist)
    const allowedAssets = whaleData.allowedAssets
      .split(',')
      .map(asset => asset.trim().toUpperCase());

    if (!allowedAssets.includes(marketData.currentAsset.toUpperCase())) {
      return {
        shouldExecute: false,
        reason: `[PONTO 3 - ASSET] ❌ Ativo não permitido (${marketData.currentAsset} não está em [${allowedAssets.join(', ')}])`,
        logColor: 'ORANGE',
        severity: 'WARNING',
      };
    }

    this.logger.log(
      `[PONTO 3 - ASSET] ✅ Ativo permitido: ${marketData.currentAsset} está em whitelist`,
    );

    // Ponto 4: Validação Técnica (RSI + Pullback)
    const technicalAnalysis = this.technicalAnalysisService.analyzeTechnicals(
      marketData.currentPrice,
    );

    if (!technicalAnalysis) {
      return {
        shouldExecute: false,
        reason: `[PONTO 4 - TÉCNICO] ⚠️ Dados técnicos insuficientes (menos de 15 preços no buffer)`,
        logColor: 'ORANGE',
        severity: 'WARNING',
      };
    }

    // Sub-validação: Se RSI > 75, aguardar pullback
    if (this.technicalAnalysisService.shouldWaitForPullback(technicalAnalysis)) {
      return {
        shouldExecute: false,
        reason: `[PONTO 4 - TÉCNICO] ⏸️ Aguardando pullback (RSI ${technicalAnalysis.rsi.toFixed(2)} > 75 e sem pullback em range)`,
        logColor: 'ORANGE',
        severity: 'WARNING',
        technicalAnalysis,
      };
    }

    // Sub-validação: Verificar se as condições técnicas são ideais
    const isIdealCondition = this.technicalAnalysisService.isIdealConditionForEntry(
      technicalAnalysis,
    );

    if (!isIdealCondition) {
      this.logger.warn(
        `[PONTO 4 - TÉCNICO] ⚠️ Condições não ideais: ${this.technicalAnalysisService.describeAnalysis(technicalAnalysis)}`,
      );
      // Nota: Não bloqueamos completamente, apenas alertamos. Depende da estratégia.
    }

    this.logger.log(
      `[PONTO 4 - TÉCNICO] ✅ Validação técnica OK: ${this.technicalAnalysisService.describeAnalysis(technicalAnalysis)}`,
    );

    // Todos os pontos de controle passaram!
    return {
      shouldExecute: true,
      reason: `[APROVADO] ✅ Baleia ${whaleData.name} - Todos os 4 pontos validados. Condições ideais para execução.`,
      logColor: 'TEAL',
      severity: 'INFO',
      technicalAnalysis,
    };
  }

  /**
   * Valida apenas ponto 4 (análise técnica)
   * Útil para verificações incrementais
   */
  validateTechnical(
    currentPrice: number,
    whale: Whale,
  ): { isValid: boolean; reason: string; analysis: TechnicalAnalysisResult | null } {
    const analysis = this.technicalAnalysisService.analyzeTechnicals(currentPrice);

    if (!analysis) {
      return {
        isValid: false,
        reason: 'Dados técnicos insuficientes',
        analysis: null,
      };
    }

    const shouldWait = this.technicalAnalysisService.shouldWaitForPullback(analysis);

    return {
      isValid: !shouldWait,
      reason: shouldWait
        ? `Aguardando pullback (RSI ${analysis.rsi.toFixed(2)} > 75)`
        : `Condições técnicas OK: ${this.technicalAnalysisService.describeAnalysis(analysis)}`,
      analysis,
    };
  }

  /**
   * Formata mensagem de log estruturada (para Frontend)
   */
  formatLogMessage(decision: ExecutionDecision): {
    type: 'ANALYSIS' | 'ABORT';
    color: string;
    message: string;
    timestamp: string;
  } {
    const isAnalysis = decision.logColor === 'TEAL';
    const colorMap = {
      TEAL: '#06777F',
      ORANGE: '#FB4629',
    };

    return {
      type: isAnalysis ? 'ANALYSIS' : 'ABORT',
      color: colorMap[decision.logColor],
      message: decision.reason,
      timestamp: new Date().toISOString(),
    };
  }
}


