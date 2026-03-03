import React, { useState, useEffect } from 'react';
import { Navbar, Sidebar } from '../Layout/Navbar';
import { LogsFeed } from './LogsFeed';
import { StatsCard } from './StatsCard';
import { Activity, BarChart3, Zap, TrendingUp } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    whalesActive: 3,
    tradesExecuted: 24,
    systemStatus: 'Ativo',
    profitToday: '$1,245.50',
  });

  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F1419] via-[#1A1F2E] to-[#0F1419]">
      <Navbar />

      <div className="flex">
        {/* Sidebar */}
        <div className="hidden lg:block">
          <div className="w-64 h-screen fixed left-0 top-16 z-10">
            <Sidebar isOpen={true} />
          </div>
        </div>

        {/* Main Content */}
        <main className={`flex-1 mt-16 transition-all duration-300 ${!isMobile ? 'lg:ml-64' : ''}`}>
          <div className="p-4 md:p-8">
            {/* Page Title */}
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Dashboard</h1>
              <p className="text-gray-400">Monitoramento em tempo real do Sniper II HFT</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatsCard
                title="Baleias Ativas"
                value={stats.whalesActive}
                subtitle="Monitoradas agora"
                icon={<Zap className="w-6 h-6" />}
                backgroundColor="from-[#06777F] to-[#055f67]"
                trend="up"
                trendValue="+100%"
              />
              <StatsCard
                title="Trades Executados"
                value={stats.tradesExecuted}
                subtitle="Hoje (modo simulação)"
                icon={<BarChart3 className="w-6 h-6" />}
                backgroundColor="from-[#FB4629] to-[#e63a1f]"
                trend="up"
                trendValue="+8"
              />
              <StatsCard
                title="Lucro do Dia"
                value={stats.profitToday}
                subtitle="Paper Trading"
                icon={<TrendingUp className="w-6 h-6" />}
                backgroundColor="from-[#DAF043] to-[#c5d139]"
                trend="up"
                trendValue="+12.5%"
              />
              <StatsCard
                title="Status do Sistema"
                value={stats.systemStatus}
                subtitle="Tempo real"
                icon={<Activity className="w-6 h-6 animate-pulse" />}
                backgroundColor="from-green-600 to-green-700"
                trend="neutral"
              />
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Logs Feed (Takes 2 columns on large screens) */}
              <div className="lg:col-span-2 h-[600px]">
                <LogsFeed />
              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">
                {/* System Info Card */}
                <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl p-6 hover:border-[#06777F]/40 transition-all">
                  <h3 className="text-lg font-bold text-white mb-4">Status do Sistema</h3>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2 bg-[#06777F]/10 rounded">
                      <span className="text-gray-400 text-sm">Conexão Backend</span>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-green-400 text-xs font-bold">ATIVO</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 bg-[#FB4629]/10 rounded">
                      <span className="text-gray-400 text-sm">WebSocket</span>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                        <span className="text-blue-400 text-xs font-bold">CONECTADO</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 bg-[#DAF043]/10 rounded">
                      <span className="text-gray-400 text-sm">Motor de Análise</span>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
                        <span className="text-yellow-400 text-xs font-bold">RODANDO</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 bg-purple-500/10 rounded">
                      <span className="text-gray-400 text-sm">Paper Trading</span>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
                        <span className="text-purple-400 text-xs font-bold">MODO SIM</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-white mb-4">Ações Rápidas</h3>

                  <div className="space-y-2">
                    <button className="w-full py-2 px-4 bg-[#06777F]/20 hover:bg-[#06777F]/40 border border-[#06777F]/50 text-[#06777F] font-semibold rounded-lg transition-all hover:scale-105">
                      📊 Paper Trading
                    </button>
                    <button className="w-full py-2 px-4 bg-[#FB4629]/20 hover:bg-[#FB4629]/40 border border-[#FB4629]/50 text-[#FB4629] font-semibold rounded-lg transition-all hover:scale-105">
                      ⚙️ Configuração
                    </button>
                    <button className="w-full py-2 px-4 bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-400 font-semibold rounded-lg transition-all hover:scale-105">
                      🛑 Kill Switch
                    </button>
                  </div>
                </div>

                {/* Last Update */}
                <div className="bg-[#0F1419] border border-[#06777F]/20 rounded-xl p-4 text-center">
                  <p className="text-gray-500 text-xs mb-1">Última Atualização</p>
                  <p className="text-[#06777F] font-bold text-sm">
                    {new Date().toLocaleTimeString('pt-BR')}
                  </p>
                  <p className="text-gray-600 text-xs mt-2">Auto-refresh a cada 5s</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

