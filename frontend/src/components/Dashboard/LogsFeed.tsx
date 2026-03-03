import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Activity, Zap } from 'lucide-react';
import { LogEntry } from '../../types/api.types';

interface LogsFeedProps {
  maxLogs?: number;
}

export const LogsFeed: React.FC<LogsFeedProps> = ({ maxLogs = 50 }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Simular logs em tempo real (será substituído por WebSocket)
  useEffect(() => {
    const mockLogs: LogEntry[] = [
      {
        type: 'INFO',
        color: '#06777F',
        message: '[SISTEMA] Sniper II HFT inicializado com sucesso',
        timestamp: new Date().toISOString(),
        metadata: {},
      },
      {
        type: 'INFO',
        color: '#06777F',
        message: '[WATCHER] Conectado ao WebSocket da Polymarket',
        timestamp: new Date(Date.now() - 2000).toISOString(),
        metadata: {},
      },
      {
        type: 'INFO',
        color: '#06777F',
        message: '[PAPER TRADING] 3 baleias carregadas para monitoramento',
        timestamp: new Date(Date.now() - 4000).toISOString(),
        metadata: {},
      },
      {
        type: 'ANALYSIS',
        color: '#06777F',
        message: '[ANÁLISE] Baleia Trump - RSI em 45, Pullback 4.2%, condições ideais',
        timestamp: new Date(Date.now() - 6000).toISOString(),
        metadata: { rsi: 45, sma: 0.38, pullback: 4.2, whaleName: 'Trump' },
      },
      {
        type: 'SUCCESS',
        color: '#00FF00',
        message: '[TRADE] Compra simulada executada para Baleia Trump a 0.32 USDC',
        timestamp: new Date(Date.now() - 8000).toISOString(),
        metadata: { whaleId: 1, whaleName: 'Trump' },
      },
    ];

    setLogs(mockLogs);
  }, []);

  // Auto-scroll quando novos logs chegarem
  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const getLogIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'SUCCESS':
        return <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />;
      case 'CRITICAL':
        return <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />;
      case 'CANCEL':
        return <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0" />;
      case 'ANALYSIS':
        return <Zap className="w-5 h-5 text-blue-400 flex-shrink-0" />;
      default:
        return <Activity className="w-5 h-5 text-gray-400 flex-shrink-0 animate-pulse" />;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#0F1419] rounded-xl border border-[#06777F]/20 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#06777F]/20 to-transparent p-4 border-b border-[#06777F]/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
            <h2 className="text-lg font-bold text-white">Feed de Atividades em Tempo Real</h2>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer hover:text-gray-300">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="w-4 h-4"
              />
              Auto-scroll
            </label>
          </div>
        </div>
      </div>

      {/* Logs Container */}
      <div className="flex-1 overflow-y-auto space-y-2 p-4 scrollbar-thin scrollbar-track-[#1A1F2E] scrollbar-thumb-[#06777F]/30">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <Activity className="w-12 h-12 mb-4 opacity-50" />
            <p>Aguardando atividades...</p>
          </div>
        ) : (
          logs.map((log, index) => (
            <div
              key={index}
              className="group p-3 bg-[#1A1F2E]/50 hover:bg-[#1A1F2E] border border-[#06777F]/10 hover:border-[#06777F]/30 rounded-lg transition-all hover:translate-x-1"
            >
              <div className="flex gap-3">
                {/* Icon */}
                {getLogIcon(log.type)}

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-gray-200 text-sm break-words font-mono">{log.message}</p>
                    <span className="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">
                      {formatTime(log.timestamp)}
                    </span>
                  </div>

                  {/* Metadata */}
                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {log.metadata.rsi !== undefined && (
                        <div className="text-xs bg-[#06777F]/10 px-2 py-1 rounded border border-[#06777F]/20">
                          <span className="text-gray-500">RSI:</span>
                          <span className="text-[#06777F] ml-1 font-bold">{log.metadata.rsi.toFixed(2)}</span>
                        </div>
                      )}
                      {log.metadata.pullback !== undefined && (
                        <div className="text-xs bg-[#FB4629]/10 px-2 py-1 rounded border border-[#FB4629]/20">
                          <span className="text-gray-500">Pullback:</span>
                          <span className="text-[#FB4629] ml-1 font-bold">{log.metadata.pullback.toFixed(2)}%</span>
                        </div>
                      )}
                      {log.metadata.whaleName && (
                        <div className="text-xs bg-[#DAF043]/10 px-2 py-1 rounded border border-[#DAF043]/20">
                          <span className="text-gray-500">Baleia:</span>
                          <span className="text-[#DAF043] ml-1 font-bold">{log.metadata.whaleName}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={logsEndRef} />
      </div>

      {/* Footer Stats */}
      <div className="bg-[#1A1F2E]/50 border-t border-[#06777F]/20 p-3 grid grid-cols-3 gap-2 text-xs">
        <div className="text-center">
          <p className="text-gray-500">Total de Logs</p>
          <p className="text-[#06777F] font-bold text-lg">{logs.length}</p>
        </div>
        <div className="text-center border-l border-r border-[#06777F]/20">
          <p className="text-gray-500">Status</p>
          <p className="text-green-400 font-bold">Ativo</p>
        </div>
        <div className="text-center">
          <p className="text-gray-500">Última Atividade</p>
          <p className="text-white font-bold text-sm">
            {logs.length > 0 ? formatTime(logs[logs.length - 1].timestamp) : '-'}
          </p>
        </div>
      </div>
    </div>
  );
};

