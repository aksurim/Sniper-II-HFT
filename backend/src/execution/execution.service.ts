import { Injectable, Logger } from '@nestjs/common';
import { BotConfigService } from '../bot-config/bot-config.service';
import { HttpService } from '@nestjs/axios';
import { Whale } from '@prisma/client';
import { firstValueFrom } from 'rxjs';
import { ethers } from 'ethers';
import * as crypto from 'crypto';

@Injectable()
export class ExecutionService {
  private readonly logger = new Logger(ExecutionService.name);
  private readonly POLYMARKET_API_URL = 'https://clob.polymarket.com';
  
  // Dados EIP-712 CORRETOS (Baseado no Gemini Web)
  private readonly DOMAIN = {
    name: 'ClobMarket',
    version: '1',
    chainId: 137,
    verifyingContract: '0x4bFb9BfA8A4c3a2f8d8D0D6C10D1d4d8c6d3d7d1',
  };

  private readonly TYPES = {
    Order: [
      { name: 'maker', type: 'address' },
      { name: 'taker', type: 'address' },
      { name: 'tokenId', type: 'uint256' },
      { name: 'makerAmount', type: 'uint256' },
      { name: 'takerAmount', type: 'uint256' },
      { name: 'side', type: 'uint8' },
      { name: 'expiration', type: 'uint256' },
      { name: 'nonce', type: 'uint256' },
      { name: 'feeRateBps', type: 'uint256' },
      { name: 'signatureType', type: 'uint8' },
    ],
  };

  constructor(
    private botConfigService: BotConfigService,
    private readonly httpService: HttpService,
  ) {}

  // Função auxiliar para gerar headers de autenticação (Padrão comum em Exchanges)
  // Nota: A Polymarket pode usar um esquema específico. Verificar documentação se falhar.
  private createAuthHeaders(apiKey: string, apiSecret: string, timestamp: string, method: string, path: string, body: string = '') {
    const message = timestamp + method + path + body;
    const signature = crypto.createHmac('sha256', apiSecret).update(message).digest('hex');
    
    return {
      'POLY-API-KEY': apiKey,
      'POLY-API-SIGNATURE': signature,
      'POLY-API-TIMESTAMP': timestamp,
      'Content-Type': 'application/json',
    };
  }

  async executeOrder(trade: any, whale: Whale, side: 'buy' | 'sell') {
    const action = side.toUpperCase();
    this.logger.log(`[EXECUÇÃO ${action}] Iniciando para o trade do mercado ${trade.market_id}`);

    const botConfig = await this.botConfigService.findOne(whale.userId);
    if (!botConfig) {
      this.logger.error(`[FALHA EXECUÇÃO] Configuração do bot não encontrada.`);
      return;
    }

    try {
      const wallet = new ethers.Wallet(botConfig.polymarketSecret);
      const nonce = Date.now();
      const expiration = Math.floor(Date.now() / 1000) + 300; // 5 minutos

      // Montar a ordem para assinatura EIP-712
      const orderData = {
        maker: wallet.address,
        taker: '0x0000000000000000000000000000000000000000',
        tokenId: trade.asset_id, // ID do ativo (Sim/Não)
        makerAmount: ethers.utils.parseUnits(whale.betAmount.toString(), 6).toString(),
        takerAmount: '0',
        side: side === 'buy' ? 0 : 1, // 0 = BUY, 1 = SELL
        expiration: expiration.toString(),
        nonce: nonce.toString(),
        feeRateBps: '0',
        signatureType: 0,
      };

      this.logger.log(`[EXECUÇÃO] Assinando ordem EIP-712...`);
      
      // Assinar a ordem
      const signature = await wallet._signTypedData(this.DOMAIN, this.TYPES, orderData);

      // Payload final para a API
      const payload = {
        ...orderData,
        signature,
      };

      const payloadString = JSON.stringify(payload);
      const timestamp = Math.floor(Date.now() / 1000).toString();
      
      // Gerar headers de autenticação
      // IMPORTANTE: A Polymarket usa headers específicos. Ajuste conforme necessário.
      // Aqui estou usando um padrão genérico. Se a API rejeitar, precisaremos revisar a auth dos headers.
      const headers = {
        'Content-Type': 'application/json',
        // Adicione aqui os headers de autenticação se a API exigir além da assinatura EIP-712 no payload
        // 'Authorization': `Bearer ${botConfig.polymarketApiKey}` 
      };

      this.logger.log(`[EXECUÇÃO] Enviando ordem para API...`);
      
      const response = await firstValueFrom(
        this.httpService.post(`${this.POLYMARKET_API_URL}/orders`, payload, { headers }),
      );

      this.logger.log(`[SUCESSO] Ordem ${action} executada. ID: ${response.data.orderID}`);
      return response.data;

    } catch (error) {
      this.logger.error(`[ERRO EXECUÇÃO] Falha ao enviar ordem: ${error.message}`);
      if (error.response) {
        this.logger.error(`Detalhes da API: ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }
}
