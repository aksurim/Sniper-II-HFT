import React, { useState, useEffect } from 'react';
import { Navbar, Sidebar } from '../Layout/Navbar';
import { apiClient } from '../../services/api';
import { SimulationReport, WhaleSimulationStats } from '../../types/api.types';
import { TrendingUp, TrendingDown, Zap, AlertCircle, CheckCircle } from 'lucide-react';

export const PaperTradingPage: React.FC = () => {
  const [report, setReport] = useState<SimulationReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchReport();
    // Refresh a cada 5 segundos
    const interval = setInterval(fetchReport, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getSimulationReport();
      setReport(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados de Paper Trading');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'EXCELLENT':
        return 'from-green-600 to-green-700 text-white';
      case 'GOOD':
        return 'from-blue-600 to-blue-700 text-white';
      case 'AVERAGE':
        return 'from-yellow-600 to-yellow-700 text-white';
      case 'POOR':
        return 'from-red-600 to-red-700 text-white';
      default:
        return 'from-gray-600 to-gray-700 text-white';
    }
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'EXCELLENT':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'GOOD':
        return <CheckCircle className="w-5 h-5 text-blue-400" />;
      case 'AVERAGE':
        return <AlertCircle className="w-5 h-5 text-yellow-400" />;
      case 'POOR':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F1419] via-[#1A1F2E] to-[#0F1419]">
      <Navbar />

      <div className="flex">
        <div className="hidden lg:block">
          <div className="w-64 h-screen fixed left-0 top-16 z-10">
            <Sidebar isOpen={true} />
          </div>
        </div>

        <main className={`flex-1 mt-16 transition-all duration-300 ${!isMobile ? 'lg:ml-64' : ''}`}>
          <div className="p-4 md:p-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Paper Trading</h1>
              <p className="text-gray-400">Modo simulação - Teste suas estratégias sem risco</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full border-4 border-[#06777F]/30 border-t-[#06777F] animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-400">Carregando dados de simulação...</p>
                </div>
              </div>
            )}

            {/* Content */}
            {!loading && report && (
              <div className="space-y-8">
                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-[#06777F] to-[#055f67] p-6 rounded-xl border border-white/10">
                    <p className="text-white/70 text-sm mb-2">Total de Simulações</p>
                    <p className="text-4xl font-bold text-white">{report.totalSimulatedTrades}</p>
                    <p className="text-white/50 text-xs mt-2">Trades executadas em modo simulado</p>
                  </div>

                  <div className="bg-gradient-to-br from-[#FB4629] to-[#e63a1f] p-6 rounded-xl border border-white/10">
                    <p className="text-white/70 text-sm mb-2">Lucro Total (Simulado)</p>
                    <p className="text-4xl font-bold text-white">
                      ${report.totalSimulatedProfit.toFixed(2)}
                    </p>
                    <p className="text-white/50 text-xs mt-2">Sem dinheiro real em risco</p>
                  </div>

                  <div className="bg-gradient-to-br from-[#DAF043] to-[#c5d139] p-6 rounded-xl border border-white/10">
                    <p className="text-white/70 text-sm mb-2">Baleias Monitoradas</p>
                    <p className="text-4xl font-bold text-white">{report.totalWhalesMonitored}</p>
                    <p className="text-white/50 text-xs mt-2">Carteiras em análise</p>
                  </div>
                </div>

                {/* Recommended for Real Mode */}
                {report.recommendedForRealMode.length > 0 && (
                  <div className="bg-gradient-to-r from-green-500/20 to-transparent border border-green-500/30 p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-green-400 mb-4 flex items-center gap-2">
                      <CheckCircle className="w-6 h-6" />
                      Recomendações para Modo Real
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {report.recommendedForRealMode.map((whale) => (
                        <div key={whale.whaleId} className="bg-[#1A1F2E] p-4 rounded-lg border border-green-500/20">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-bold text-white">{whale.whaleName}</p>
                            <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded font-bold">
                              ✓ PRONTO
                            </span>
                          </div>
                          <div className="space-y-1 text-sm">
                            <p className="text-gray-400">
                              Taxa de Acerto: <span className="text-green-400 font-bold">{whale.winRate.toFixed(2)}%</span>
                            </p>
                            <p className="text-gray-400">
                              Lucro: <span className="text-green-400 font-bold">${whale.totalProfit.toFixed(2)}</span>
                            </p>
                          </div>
                          <button className="w-full mt-3 py-2 px-3 bg-green-500/20 hover:bg-green-500/30 border border-green-500 text-green-400 font-semibold rounded transition-all">
                            🚀 Ativar Modo Real
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Whales Table */}
                <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl overflow-hidden">
                  <div className="bg-gradient-to-r from-[#06777F]/20 to-transparent p-4 border-b border-[#06777F]/20">
                    <h3 className="text-lg font-bold text-white">Desempenho por Baleia</h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-[#0F1419] border-b border-[#06777F]/20">
                          <th className="px-6 py-3 text-left text-sm font-semibold text-gray-400">Baleia</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-gray-400">Total</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-gray-400">Fechadas</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-gray-400">Taxa de Acerto</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-gray-400">Lucro Total</th>
                          <th className="px-6 py-3 text-left text-sm font-semibold text-gray-400">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.whaleStats.map((stat) => (
                          <tr key={stat.whaleId} className="border-b border-[#06777F]/10 hover:bg-[#06777F]/5 transition-colors">
                            <td className="px-6 py-4 text-white font-semibold">{stat.whaleName}</td>
                            <td className="px-6 py-4 text-gray-400">{stat.totalTrades}</td>
                            <td className="px-6 py-4 text-gray-400">{stat.closedTrades}</td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                {stat.winRate >= 50 ? (
                                  <TrendingUp className="w-4 h-4 text-green-400" />
                                ) : (
                                  <TrendingDown className="w-4 h-4 text-red-400" />
                                )}
                                <span className={stat.winRate >= 50 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                                  {stat.winRate.toFixed(2)}%
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={stat.totalProfit > 0 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                                ${stat.totalProfit.toFixed(2)}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${getRecommendationColor(stat.recommendation)}`}>
                                {getRecommendationIcon(stat.recommendation)}
                                <span className="text-xs font-bold">{stat.recommendation}</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Refresh Info */}
                <div className="bg-[#0F1419] border border-[#06777F]/20 rounded-xl p-4 text-center">
                  <p className="text-gray-500 text-sm">
                    Dados atualizados automaticamente a cada 5 segundos
                  </p>
                  <button
                    onClick={fetchReport}
                    disabled={loading}
                    className="mt-3 px-4 py-2 bg-[#06777F]/20 hover:bg-[#06777F]/40 border border-[#06777F] text-[#06777F] font-semibold rounded transition-all disabled:opacity-50"
                  >
                    🔄 Atualizar Agora
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

