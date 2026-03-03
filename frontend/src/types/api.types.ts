/**
 * API Types - Interfaces para comunicação com Backend
 * Define a estrutura de dados esperada do servidor
 */

// ============= AUTH =============
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    isActive: boolean;
  };
}

// ============= LOGS =============
export interface LogEntry {
  type: 'ANALYSIS' | 'ABORT' | 'SUCCESS' | 'CRITICAL' | 'INFO' | 'CANCEL';
  color: string; // #06777F ou #FB4629 ou outros
  message: string;
  timestamp: string; // ISO 8601
  metadata?: {
    rsi?: number;
    sma?: number;
    pullback?: number;
    whaleId?: number;
    whaleName?: string;
  };
}

// ============= PAPER TRADING =============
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

export interface SimulationReport {
  totalWhalesMonitored: number;
  totalSimulatedTrades: number;
  totalSimulatedProfit: number;
  whaleStats: WhaleSimulationStats[];
  recommendedForRealMode: Array<{
    whaleId: number;
    whaleName: string;
    winRate: number;
    totalProfit: number;
  }>;
}

// ============= SYSTEM STATUS =============
export interface SystemStatus {
  isConnected: boolean;
  botActive: boolean;
  whalesMonitored: number;
  totalExecutedTrades: number;
  lastActivityTime: string;
}

