import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { WhalesService } from '../whales/whales.service';
import { BotConfigService } from '../bot-config/bot-config.service';
import { WebSocket } from 'ws';
import { Whale } from '@prisma/client';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ExecutionService } from '../execution/execution.service';
import { ExitStrategyService } from '../exit-strategy/exit-strategy.service';
import { PriceTrackerService } from '../technical-analysis/price-tracker.service';
import { ExecutionDecisionEngine } from '../technical-analysis/execution-decision.engine';
import { PaperTradingService } from '../paper-trading/paper-trading.service';

@Injectable()
export class WatcherService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WatcherService.name);
  private ws: WebSocket;
  private isConnected = false;
  private reconnectInterval = 5000; // 5 segundos

  private activeWhales = new Map<string, Whale>();
  private readonly POLYMARKET_API_URL = 'https://clob.polymarket.com';

  constructor(
    private whalesService: WhalesService,
    private botConfigService: BotConfigService,
    private readonly httpService: HttpService,
    private executionService: ExecutionService,
    private exitStrategyService: ExitStrategyService,
    private priceTrackerService: PriceTrackerService,
    private executionDecisionEngine: ExecutionDecisionEngine,
    private paperTradingService: PaperTradingService,
  ) {}

  onModuleInit() {
    this.connect();
  }

  onModuleDestroy() {
    this.disconnect();
  }

  private connect() {
    const wsUrl = 'wss://ws-subscriptions-clob.polymarket.com/ws/market';
    this.logger.log(`Conectando ao WebSocket da Polymarket: ${wsUrl}`);
    this.ws = new WebSocket(wsUrl);

    this.ws.on('open', async () => {
      this.logger.log('Conectado ao WebSocket da Polymarket');
      this.isConnected = true;
      await this.subscribeToWhales();
    });

    this.ws.on('message', (data) => {
      this.handleMessage(data);
    });

    this.ws.on('error', (error) => {
      this.logger.error(`Erro no WebSocket: ${error.message}`);
    });

    this.ws.on('close', () => {
      this.logger.warn('Conexão WebSocket fechada. Reconectando...');
      this.isConnected = false;
      setTimeout(() => this.connect(), this.reconnectInterval);
    });
  }

  private disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }

  private async subscribeToWhales() {
    this.logger.log('Buscando baleias ativas para monitoramento...');
    const whales = await this.whalesService.findAllActive();
    
    this.activeWhales.clear();
    whales.forEach(whale => {
      this.activeWhales.set(whale.address.toLowerCase(), whale);
    });

    this.logger.log(`${this.activeWhales.size} baleias ativas foram carregadas no cache.`);

    if (this.activeWhales.size > 0) {
      const subscriptionMessage = {
        "id": "1",
        "method": "subscribe",
        "params": ["trades"]
      };
      this.ws.send(JSON.stringify(subscriptionMessage));
      this.logger.log('Enviada mensagem de subscrição para o canal de "trades".');
    } else {
      this.logger.log('Nenhuma baleia ativa para monitorar. Aguardando...');
    }
  }

  private handleMessage(data: any) {
    try {
      const message = JSON.parse(data.toString());

      if (message.method === 'subscription' && message.params?.result?.data) {
        const trade = message.params.result.data;
        const takerAddress = trade.taker.toLowerCase();

        if (this.activeWhales.has(takerAddress)) {
          const whale = this.activeWhales.get(takerAddress);
          this.logger.log(`[BALEIA DETECTADA] Nova transação da baleia: ${whale.name} (${whale.address})`);
          
          this.validateAndProcessTrade(trade, whale);
        }
      }
    } catch (error) {
      this.logger.error(`Erro ao processar mensagem: ${error.message}`);
    }
  }

  private async validateAndProcessTrade(trade: any, whale: Whale) {
    const marketId = trade.market_id;
    const tradePrice = parseFloat(trade.price);
    const currentAsset = trade.asset || 'UNKNOWN'; // Extrair o ativo da transação

    this.logger.log(`[VALIDAÇÃO] Iniciando para o mercado: ${marketId} (Preço: ${tradePrice})`);

    try {
      // Buscar dados do mercado da Polymarket
      const marketDataUrl = `${this.POLYMARKET_API_URL}/sampling-simplified-markets/${marketId}`;
      const response = await firstValueFrom(this.httpService.get(marketDataUrl));
      const marketData = response.data;

      // Calcular idade do mercado
      const marketStartTime = new Date(marketData.start_time_iso);
      const currentTime = new Date();
      const marketAgeSec = (currentTime.getTime() - marketStartTime.getTime()) / 1000;

      // Adicionar preço ao tracker (para análise técnica)
      this.priceTrackerService.addPrice(tradePrice);

      // Preparar dados para validação
      const validationData = {
        marketId,
        marketAge: marketAgeSec,
        currentPrice: tradePrice,
        currentAsset,
      };

      // Executar os 4 pontos de controle
      const decision = this.executionDecisionEngine.shouldExecuteTrade(whale, validationData);

      // Log formatado para o Frontend
      const logMessage = this.executionDecisionEngine.formatLogMessage(decision);
      this.logger.log(
        `[${logMessage.type}] ${logMessage.message} (Cor: ${logMessage.color})`,
      );

      if (!decision.shouldExecute) {
        this.logger.warn(
          `[REJECTED] Trade rejeitado pela validação: ${decision.reason}`,
        );
        return;
      }

      // Se passou em todos os pontos, executar a ordem
      this.logger.log(
        `[APPROVED] Trade aprovado para execução: ${whale.name} | Mercado: ${marketId}`,
      );

      const executedOrder = await this.executionService.executeOrder(
        trade,
        whale,
        'buy',
      );

      if (executedOrder) {
        this.exitStrategyService.monitorPosition(trade, whale, tradePrice);
      }
    } catch (error) {
      this.logger.error(
        `[ERRO DE VALIDAÇÃO] Falha ao processar trade do mercado ${marketId}: ${error.message}`,
      );
    }
  }
}
