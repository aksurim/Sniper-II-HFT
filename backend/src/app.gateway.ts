import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
})
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AppGateway.name);
  private connectedClients: Map<string, Socket> = new Map();

  handleConnection(client: Socket) {
    const userId = client.handshake.auth?.userId || client.id;
    this.connectedClients.set(userId, client);

    this.logger.log(`✅ Cliente conectado: ${userId} (Total: ${this.connectedClients.size})`);

    // Notificar todos os clientes sobre nova conexão
    this.server.emit('system-status', {
      isConnected: true,
      connectedClients: this.connectedClients.size,
      timestamp: new Date().toISOString(),
    });
  }

  handleDisconnect(client: Socket) {
    let userId = '';

    // Encontrar o usuário que foi desconectado
    for (const [key, socket] of this.connectedClients.entries()) {
      if (socket.id === client.id) {
        userId = key;
        this.connectedClients.delete(key);
        break;
      }
    }

    this.logger.log(`❌ Cliente desconectado: ${userId} (Total: ${this.connectedClients.size})`);

    // Notificar todos os clientes sobre desconexão
    this.server.emit('system-status', {
      isConnected: true,
      connectedClients: this.connectedClients.size,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Broadcast de logs em tempo real para todos os clientes
   */
  broadcastLog(logEntry: {
    type: string;
    color: string;
    message: string;
    timestamp: string;
    metadata?: any;
  }): void {
    this.logger.debug(`[LOG] Broadcasting: ${logEntry.message}`);
    this.server.emit('log', logEntry);
  }

  /**
   * Broadcast de atualizações de Paper Trading
   */
  broadcastStatsUpdate(stats: any): void {
    this.logger.debug('[STATS] Broadcasting stats update');
    this.server.emit('stats-update', stats);
  }

  /**
   * Broadcast de status do sistema
   */
  broadcastSystemStatus(status: any): void {
    this.logger.debug('[SYSTEM] Broadcasting system status');
    this.server.emit('system-status', status);
  }

  /**
   * Listener para Kill Switch
   */
  @SubscribeMessage('kill-switch')
  handleKillSwitch(client: Socket, data: any): void {
    this.logger.warn('🛑 KILL SWITCH ATIVADO!');

    // Notificar todos os clientes
    this.server.emit('kill-switch-activated', {
      timestamp: new Date().toISOString(),
      message: 'Sistema interrompido pelo usuário',
    });
  }

  /**
   * Listener para Ativar Modo Real
   */
  @SubscribeMessage('activate-real-mode')
  handleActivateRealMode(client: Socket, data: { whaleId: number }): void {
    this.logger.log(`🚀 Ativando modo real para baleia ${data.whaleId}`);

    this.server.emit('mode-activated', {
      whaleId: data.whaleId,
      mode: 'REAL',
      timestamp: new Date().toISOString(),
      message: `Modo real ativado para baleia ${data.whaleId}`,
    });
  }

  /**
   * Listener para Heartbeat
   */
  @SubscribeMessage('heartbeat')
  handleHeartbeat(client: Socket): void {
    client.emit('heartbeat-response', {
      timestamp: new Date().toISOString(),
    });
  }
}

