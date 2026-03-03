import { io, Socket } from 'socket.io-client';
import { LogEntry } from '../types/api.types';

class WebSocketService {
  private socket: Socket | null = null;
  private url = process.env.REACT_APP_WS_URL || 'http://localhost:3000';
  private listeners: Map<string, Function[]> = new Map();

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.url, {
          auth: {
            token: localStorage.getItem('access_token'),
          },
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        this.socket.on('connect', () => {
          console.log('✅ WebSocket conectado');
          this.emit('connected', { timestamp: new Date() });
          resolve();
        });

        this.socket.on('disconnect', () => {
          console.log('❌ WebSocket desconectado');
          this.emit('disconnected', { timestamp: new Date() });
        });

        this.socket.on('error', (error) => {
          console.error('⚠️ Erro WebSocket:', error);
          reject(error);
        });

        // Listener para logs em tempo real
        this.socket.on('log', (log: LogEntry) => {
          this.emit('log', log);
        });

        // Listener para atualizações de stats do Paper Trading
        this.socket.on('stats-update', (data) => {
          this.emit('stats-update', data);
        });

        // Listener para status do sistema
        this.socket.on('system-status', (status) => {
          this.emit('system-status', status);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function): void {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)!;
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any): void {
    if (this.listeners.has(event)) {
      this.listeners.get(event)!.forEach((callback) => callback(data));
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  // Emitir eventos para o backend
  emitKillSwitch(): void {
    if (this.socket) {
      this.socket.emit('kill-switch', { timestamp: new Date() });
    }
  }

  emitActivateModeReal(whaleId: number): void {
    if (this.socket) {
      this.socket.emit('activate-real-mode', { whaleId, timestamp: new Date() });
    }
  }
}

export const wsService = new WebSocketService();

