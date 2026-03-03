import { Injectable, Logger } from '@nestjs/common';
import { ExecutionService } from '../execution/execution.service';
import { HttpService } from '@nestjs/axios';
import { Whale } from '@prisma/client';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ExitStrategyService {
  private readonly logger = new Logger(ExitStrategyService.name);
  private readonly POLYMARKET_API_URL = 'https://clob.polymarket.com';

  constructor(
    private executionService: ExecutionService,
    private readonly httpService: HttpService,
  ) {}

  async monitorPosition(trade: any, whale: Whale, entryPrice: number) {
    const marketId = trade.market_id;
    this.logger.log(`[EXIT STRATEGY] Iniciando monitoramento para o mercado ${marketId} da baleia ${whale.name}`);

    const startTime = Date.now();
    const timeoutMs = whale.stopLossTimeout * 1000;
    const targetPrice = entryPrice * (1 + whale.targetProfitPct / 100);

    this.logger.log(`[EXIT STRATEGY] Meta de Lucro: ${targetPrice.toFixed(4)} | Timeout: ${whale.stopLossTimeout}s`);

    const intervalId = setInterval(async () => {
      try {
        // 1. Verificar Timeout
        if (Date.now() - startTime > timeoutMs) {
          this.logger.warn(`[TIMEOUT] Tempo limite de ${whale.stopLossTimeout}s atingido. Executando venda a mercado...`);
          clearInterval(intervalId);
          await this.executeSell(trade, whale);
          return;
        }

        // 2. Verificar Preço Atual
        const currentPrice = await this.getCurrentPrice(marketId);
        if (currentPrice === null) {
          this.logger.warn(`[AVISO] Não foi possível obter o preço atual para o mercado ${marketId}.`);
          return;
        }

        this.logger.log(`[MONITORAMENTO] Preço Atual: ${currentPrice.toFixed(4)} | Meta: ${targetPrice.toFixed(4)}`);

        if (currentPrice >= targetPrice) {
          this.logger.log(`[LUCRO] Meta de lucro atingida (${currentPrice} >= ${targetPrice}). Executando venda a mercado...`);
          clearInterval(intervalId);
          await this.executeSell(trade, whale);
          return;
        }

      } catch (error) {
        this.logger.error(`[ERRO MONITORAMENTO] ${error.message}`);
      }
    }, 1000); // Polling a cada 1 segundo para não sobrecarregar a API
  }

  private async getCurrentPrice(marketId: string): Promise<number | null> {
    try {
      const marketDataUrl = `${this.POLYMARKET_API_URL}/sampling-simplified-markets/${marketId}`;
      const response = await firstValueFrom(this.httpService.get(marketDataUrl));
      // Assumindo que a API retorna o preço do token "Yes" (índice 1)
      if (response.data && response.data.tokens && response.data.tokens[1]) {
        return parseFloat(response.data.tokens[1].price);
      }
      return null;
    } catch (error) {
      this.logger.error(`Falha ao buscar preço atual para o mercado ${marketId}: ${error.message}`);
      return null;
    }
  }

  private async executeSell(trade: any, whale: Whale) {
    this.logger.log(`[VENDA] Disparando ordem de venda para o mercado ${trade.market_id}...`);
    await this.executionService.executeOrder(trade, whale, 'sell');
  }
}
