import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { WhalesService } from '../whales/whales.service';
import { BotConfigService } from '../bot-config/bot-config.service';
import { WebSocket } from 'ws';
import { Whale } from '@prisma/client';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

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
    this.logger.log(`[VALIDAÇÃO] Iniciando para o mercado: ${marketId}`);

    try {
      // 1. Validação de Preço (Fail-Fast)
      const tradePrice = parseFloat(trade.price);
      if (tradePrice > whale.maxSharePrice) {
        this.logger.warn(`[CANCEL] Preço do trade (${tradePrice}) > Limite da baleia (${whale.maxSharePrice}). Operação abortada.`);
        return;
      }
      this.logger.log(`[VALIDAÇÃO] Preço OK: ${tradePrice} <= ${whale.maxSharePrice}`);

      // 2. Validação de Tempo
      const marketDataUrl = `${this.POLYMARKET_API_URL}/sampling-simplified-markets/${marketId}`;
      const response = await firstValueFrom(this.httpService.get(marketDataUrl));
      const marketData = response.data;
      
      const marketStartTime = new Date(marketData.start_time_iso);
      const currentTime = new Date();
      const marketAgeSec = (currentTime.getTime() - marketStartTime.getTime()) / 1000;

      if (marketAgeSec > whale.marketAgeLimitSec) {
        this.logger.warn(`[CANCEL] Idade do mercado (${marketAgeSec}s) > Limite da baleia (${whale.marketAgeLimitSec}s). Operação abortada.`);
        return;
      }
      this.logger.log(`[VALIDAÇÃO] Tempo OK: ${marketAgeSec}s <= ${whale.marketAgeLimitSec}s`);

      // 3. Se todas as validações passaram
      this.logger.log(`[APROVADO] Trade validado com sucesso para a baleia ${whale.name}.`);
      
      // Próximo passo: Disparar a ordem de compra
      this.executeTrade(trade, whale);

    } catch (error) {
      this.logger.error(`[ERRO DE VALIDAÇÃO] Falha ao buscar ou processar dados do mercado ${marketId}: ${error.message}`);
    }
  }

  private async executeTrade(trade: any, whale: Whale) {
    this.logger.log(`[EXECUÇÃO] Preparando para executar a ordem de compra...`);
    // Lógica de execução da ordem (Fase 4) será implementada aqui.
    // 1. Buscar as credenciais do usuário (dono da baleia).
    // 2. Montar e assinar a ordem de compra.
    // 3. Enviar a ordem para a API da Polymarket (POST /orders).
    // 4. Se sucesso, iniciar o ExitStrategyService.
  }
}
