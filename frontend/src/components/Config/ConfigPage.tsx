import React, { useState, useEffect } from 'react';
import { Navbar, Sidebar } from '../Layout/Navbar';
import { apiClient } from '../../services/api';
import { AlertCircle, CheckCircle, Key, Shield } from 'lucide-react';

export const ConfigPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'api' | 'whales'>('api');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [loadingWhales, setLoadingWhales] = useState(false);
  const [whales, setWhales] = useState<any[]>([]);

  const [apiConfig, setApiConfig] = useState({
    polymarketApiKey: '',
    polymarketSecret: '',
    passphrase: '',
    proxyUrl: '',
  });

  const [whaleForm, setWhaleForm] = useState({
    address: '',
    name: '',
    maxSharePrice: 0.35,
    marketAgeLimitSec: 60,
    betAmount: 100,
    targetProfitPct: 10,
    stopLossTimeout: 30,
    allowedAssets: 'BTC,ETH,TRUMP',
    isEnabled: true,
  });

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);

    // Carregar baleias ao iniciar
    loadWhales();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadWhales = async () => {
    try {
      setLoadingWhales(true);
      const data = await apiClient.getWhales();
      setWhales(data);
    } catch (error: any) {
      console.error('Erro ao carregar baleias:', error);
    } finally {
      setLoadingWhales(false);
    }
  };

  const handleApiConfigChange = (field: string, value: any) => {
    setApiConfig({ ...apiConfig, [field]: value });
  };

  const handleWhaleFormChange = (field: string, value: any) => {
    setWhaleForm({ ...whaleForm, [field]: value });
  };

  const handleSaveApiConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    setErrorMessage(null);

    try {
      await apiClient.saveBotConfig(apiConfig);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao salvar configuração');
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleAddWhale = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    setErrorMessage(null);

    try {
      await apiClient.createWhale(whaleForm);
      setSaveStatus('success');

      // Limpar formulário
      setWhaleForm({
        address: '',
        name: '',
        maxSharePrice: 0.35,
        marketAgeLimitSec: 60,
        betAmount: 100,
        targetProfitPct: 10,
        stopLossTimeout: 30,
        allowedAssets: 'BTC,ETH,TRUMP',
        isEnabled: true,
      });

      // Recarregar lista de baleias
      loadWhales();
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao adicionar baleia');
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleDeleteWhale = async (id: number) => {
    if (confirm('Tem certeza que deseja deletar esta baleia?')) {
      try {
        await apiClient.deleteWhale(id);
        loadWhales();
      } catch (error: any) {
        setErrorMessage('Erro ao deletar baleia');
      }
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
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Configuração</h1>
              <p className="text-gray-400">Gerencie suas credenciais e baleias</p>
            </div>

            {/* Status Messages */}
            {saveStatus === 'success' && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <p className="text-green-400">Configuração salva com sucesso!</p>
              </div>
            )}

            {saveStatus === 'error' && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-red-400">{errorMessage || 'Erro ao salvar configuração. Tente novamente.'}</p>
              </div>
            )}

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-[#06777F]/20">
              <button
                onClick={() => setActiveTab('api')}
                className={`px-4 py-3 font-semibold transition-all border-b-2 ${
                  activeTab === 'api'
                    ? 'border-[#06777F] text-[#06777F]'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Key className="w-4 h-4 inline mr-2" />
                API Keys
              </button>
              <button
                onClick={() => setActiveTab('whales')}
                className={`px-4 py-3 font-semibold transition-all border-b-2 ${
                  activeTab === 'whales'
                    ? 'border-[#06777F] text-[#06777F]'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Shield className="w-4 h-4 inline mr-2" />
                Baleias
              </button>
            </div>

            {/* API Config Tab */}
            {activeTab === 'api' && (
              <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl p-6">
                <h2 className="text-2xl font-bold text-white mb-6">Credenciais da Polymarket</h2>

                <form onSubmit={handleSaveApiConfig} className="space-y-6">
                  {/* API Key */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={apiConfig.polymarketApiKey}
                      onChange={(e) => handleApiConfigChange('polymarketApiKey', e.target.value)}
                      placeholder="Sua chave de API da Polymarket"
                      className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F]"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-2">Chave de autenticação da API Polymarket</p>
                  </div>

                  {/* API Secret */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      API Secret
                    </label>
                    <input
                      type="password"
                      value={apiConfig.polymarketSecret}
                      onChange={(e) => handleApiConfigChange('polymarketSecret', e.target.value)}
                      placeholder="Sua chave secreta da Polymarket"
                      className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F]"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-2">Chave secreta para assinatura de transações</p>
                  </div>

                  {/* Passphrase */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Passphrase
                    </label>
                    <input
                      type="password"
                      value={apiConfig.passphrase}
                      onChange={(e) => handleApiConfigChange('passphrase', e.target.value)}
                      placeholder="Sua passphrase da Polymarket"
                      className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F]"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-2">Passphrase para autenticação adicional</p>
                  </div>

                  {/* Proxy URL (Opcional) */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Proxy URL (Opcional)
                    </label>
                    <input
                      type="text"
                      value={apiConfig.proxyUrl}
                      onChange={(e) => handleApiConfigChange('proxyUrl', e.target.value)}
                      placeholder="http://proxy.example.com:8080"
                      className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F]"
                    />
                    <p className="text-xs text-gray-500 mt-2">Para rotação de IP (deixe em branco se não usar)</p>
                  </div>

                  {/* Save Button */}
                  <button
                    type="submit"
                    disabled={saveStatus === 'saving' || !apiConfig.polymarketApiKey}
                    className="w-full py-3 px-4 bg-gradient-to-r from-[#06777F] to-[#FB4629] text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {saveStatus === 'saving' ? '💾 Salvando...' : '✓ Salvar Configuração'}
                  </button>

                  {/* Security Warning */}
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-yellow-400 font-semibold text-sm">⚠️ Segurança</p>
                      <p className="text-yellow-400/70 text-xs mt-1">
                        Nunca compartilhe suas credenciais. Elas são criptografadas no servidor.
                      </p>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* Whales Tab */}
            {activeTab === 'whales' && (
              <div className="space-y-8">
                {/* Add Whale Form */}
                <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl p-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Adicionar Nova Baleia</h2>

                  <form onSubmit={handleAddWhale} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Whale Address */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Endereço Ethereum
                        </label>
                        <input
                          type="text"
                          value={whaleForm.address}
                          onChange={(e) => handleWhaleFormChange('address', e.target.value)}
                          placeholder="0x..."
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F]"
                          required
                        />
                      </div>

                      {/* Whale Name */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Nome da Baleia
                        </label>
                        <input
                          type="text"
                          value={whaleForm.name}
                          onChange={(e) => handleWhaleFormChange('name', e.target.value)}
                          placeholder="Ex: Trump Insider"
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F]"
                          required
                        />
                      </div>

                      {/* Max Share Price */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Preço Máximo (USDC)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={whaleForm.maxSharePrice}
                          onChange={(e) => handleWhaleFormChange('maxSharePrice', parseFloat(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                          required
                        />
                      </div>

                      {/* Market Age Limit */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Idade Máxima do Mercado (s)
                        </label>
                        <input
                          type="number"
                          value={whaleForm.marketAgeLimitSec}
                          onChange={(e) => handleWhaleFormChange('marketAgeLimitSec', parseInt(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                          required
                        />
                      </div>

                      {/* Bet Amount */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Valor da Aposta (USDC)
                        </label>
                        <input
                          type="number"
                          value={whaleForm.betAmount}
                          onChange={(e) => handleWhaleFormChange('betAmount', parseInt(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                          required
                        />
                      </div>

                      {/* Target Profit */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Lucro Alvo (%)
                        </label>
                        <input
                          type="number"
                          value={whaleForm.targetProfitPct}
                          onChange={(e) => handleWhaleFormChange('targetProfitPct', parseInt(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                          required
                        />
                      </div>

                      {/* Stop Loss Timeout */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Timeout Stop Loss (s)
                        </label>
                        <input
                          type="number"
                          value={whaleForm.stopLossTimeout}
                          onChange={(e) => handleWhaleFormChange('stopLossTimeout', parseInt(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                          required
                        />
                      </div>

                      {/* Allowed Assets */}
                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-white mb-2">
                          Ativos Permitidos (separados por vírgula)
                        </label>
                        <input
                          type="text"
                          value={whaleForm.allowedAssets}
                          onChange={(e) => handleWhaleFormChange('allowedAssets', e.target.value)}
                          placeholder="BTC,ETH,TRUMP"
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F]"
                          required
                        />
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={saveStatus === 'saving' || !whaleForm.address || !whaleForm.name}
                      className="w-full py-3 px-4 bg-gradient-to-r from-[#06777F] to-[#FB4629] text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                    >
                      {saveStatus === 'saving' ? '⏳ Adicionando...' : '➕ Adicionar Baleia'}
                    </button>
                  </form>
                </div>

                {/* Existing Whales List */}
                <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl p-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Baleias Monitoradas</h2>

                  {loadingWhales ? (
                    <p className="text-gray-400">Carregando baleias...</p>
                  ) : whales.length === 0 ? (
                    <p className="text-gray-400">Nenhuma baleia adicionada ainda</p>
                  ) : (
                    <div className="space-y-4">
                      {whales.map((whale) => (
                        <div key={whale.id} className="bg-[#0F1419] p-4 rounded-lg border border-[#06777F]/20">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-bold text-white">{whale.name}</p>
                            <button
                              onClick={() => handleDeleteWhale(whale.id)}
                              className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 border border-red-500 text-red-400 text-sm rounded font-semibold transition-all"
                            >
                              Deletar
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <p className="text-gray-400">Endereço: <span className="text-white">{whale.address.slice(0, 10)}...</span></p>
                            <p className="text-gray-400">Preço Máx: <span className="text-white">${whale.maxSharePrice}</span></p>
                            <p className="text-gray-400">Aposta: <span className="text-white">${whale.betAmount}</span></p>
                            <p className="text-gray-400">Ativo: <span className="text-white">{whale.isEnabled ? '✓' : '✗'}</span></p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export const ConfigPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'api' | 'whales'>('api');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  const [apiConfig, setApiConfig] = useState({
    polymarketApiKey: '',
    polymarketSecret: '',
    passphrase: '',
    proxyUrl: '',
  });

  const [whaleForm, setWhaleForm] = useState({
    address: '',
    name: '',
    maxSharePrice: 0.35,
    marketAgeLimitSec: 60,
    betAmount: 100,
    targetProfitPct: 10,
    stopLossTimeout: 30,
    allowedAssets: 'BTC,ETH,TRUMP',
    isEnabled: true,
  });

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleApiConfigChange = (field: string, value: any) => {
    setApiConfig({ ...apiConfig, [field]: value });
  };

  const handleWhaleFormChange = (field: string, value: any) => {
    setWhaleForm({ ...whaleForm, [field]: value });
  };

  const handleSaveApiConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    try {
      // Simular salvamento
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleAddWhale = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    try {
      // Simular salvamento
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSaveStatus('success');
      setWhaleForm({
        address: '',
        name: '',
        maxSharePrice: 0.35,
        marketAgeLimitSec: 60,
        betAmount: 100,
        targetProfitPct: 10,
        stopLossTimeout: 30,
        allowedAssets: 'BTC,ETH,TRUMP',
        isEnabled: true,
      });
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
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
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Configuração</h1>
              <p className="text-gray-400">Gerencie suas credenciais e baleias</p>
            </div>

            {/* Status Messages */}
            {saveStatus === 'success' && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <p className="text-green-400">Configuração salva com sucesso!</p>
              </div>
            )}

            {saveStatus === 'error' && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-red-400">Erro ao salvar configuração. Tente novamente.</p>
              </div>
            )}

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-[#06777F]/20">
              <button
                onClick={() => setActiveTab('api')}
                className={`px-4 py-3 font-semibold transition-all border-b-2 ${
                  activeTab === 'api'
                    ? 'border-[#06777F] text-[#06777F]'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Key className="w-4 h-4 inline mr-2" />
                API Keys
              </button>
              <button
                onClick={() => setActiveTab('whales')}
                className={`px-4 py-3 font-semibold transition-all border-b-2 ${
                  activeTab === 'whales'
                    ? 'border-[#06777F] text-[#06777F]'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Shield className="w-4 h-4 inline mr-2" />
                Baleias
              </button>
            </div>

            {/* API Config Tab */}
            {activeTab === 'api' && (
              <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl p-6">
                <h2 className="text-2xl font-bold text-white mb-6">Credenciais da Polymarket</h2>

                <form onSubmit={handleSaveApiConfig} className="space-y-6">
                  {/* API Key */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={apiConfig.polymarketApiKey}
                      onChange={(e) => handleApiConfigChange('polymarketApiKey', e.target.value)}
                      placeholder="Sua chave de API da Polymarket"
                      className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F]"
                    />
                    <p className="text-xs text-gray-500 mt-2">Chave de autenticação da API Polymarket</p>
                  </div>

                  {/* API Secret */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      API Secret
                    </label>
                    <input
                      type="password"
                      value={apiConfig.polymarketSecret}
                      onChange={(e) => handleApiConfigChange('polymarketSecret', e.target.value)}
                      placeholder="Sua chave secreta da Polymarket"
                      className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F]"
                    />
                    <p className="text-xs text-gray-500 mt-2">Chave secreta para assinatura de transações</p>
                  </div>

                  {/* Passphrase */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Passphrase
                    </label>
                    <input
                      type="password"
                      value={apiConfig.passphrase}
                      onChange={(e) => handleApiConfigChange('passphrase', e.target.value)}
                      placeholder="Sua passphrase da Polymarket"
                      className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F]"
                    />
                    <p className="text-xs text-gray-500 mt-2">Passphrase para autenticação adicional</p>
                  </div>

                  {/* Proxy URL (Opcional) */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Proxy URL (Opcional)
                    </label>
                    <input
                      type="text"
                      value={apiConfig.proxyUrl}
                      onChange={(e) => handleApiConfigChange('proxyUrl', e.target.value)}
                      placeholder="http://proxy.example.com:8080"
                      className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F]"
                    />
                    <p className="text-xs text-gray-500 mt-2">Para rotação de IP (deixe em branco se não usar)</p>
                  </div>

                  {/* Save Button */}
                  <button
                    type="submit"
                    disabled={saveStatus === 'saving'}
                    className="w-full py-3 px-4 bg-gradient-to-r from-[#06777F] to-[#FB4629] text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {saveStatus === 'saving' ? '💾 Salvando...' : '✓ Salvar Configuração'}
                  </button>

                  {/* Security Warning */}
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-yellow-400 font-semibold text-sm">⚠️ Segurança</p>
                      <p className="text-yellow-400/70 text-xs mt-1">
                        Nunca compartilhe suas credenciais. Elas são criptografadas no servidor.
                      </p>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* Whales Tab */}
            {activeTab === 'whales' && (
              <div className="space-y-8">
                {/* Add Whale Form */}
                <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl p-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Adicionar Nova Baleia</h2>

                  <form onSubmit={handleAddWhale} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Whale Address */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Endereço Ethereum
                        </label>
                        <input
                          type="text"
                          value={whaleForm.address}
                          onChange={(e) => handleWhaleFormChange('address', e.target.value)}
                          placeholder="0x..."
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F]"
                        />
                      </div>

                      {/* Whale Name */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Nome da Baleia
                        </label>
                        <input
                          type="text"
                          value={whaleForm.name}
                          onChange={(e) => handleWhaleFormChange('name', e.target.value)}
                          placeholder="Ex: Trump Insider"
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F]"
                        />
                      </div>

                      {/* Max Share Price */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Preço Máximo (USDC)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={whaleForm.maxSharePrice}
                          onChange={(e) => handleWhaleFormChange('maxSharePrice', parseFloat(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                        />
                      </div>

                      {/* Market Age Limit */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Idade Máxima do Mercado (s)
                        </label>
                        <input
                          type="number"
                          value={whaleForm.marketAgeLimitSec}
                          onChange={(e) => handleWhaleFormChange('marketAgeLimitSec', parseInt(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                        />
                      </div>

                      {/* Bet Amount */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Valor da Aposta (USDC)
                        </label>
                        <input
                          type="number"
                          value={whaleForm.betAmount}
                          onChange={(e) => handleWhaleFormChange('betAmount', parseInt(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                        />
                      </div>

                      {/* Target Profit */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Lucro Alvo (%)
                        </label>
                        <input
                          type="number"
                          value={whaleForm.targetProfitPct}
                          onChange={(e) => handleWhaleFormChange('targetProfitPct', parseInt(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                        />
                      </div>

                      {/* Stop Loss Timeout */}
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">
                          Timeout Stop Loss (s)
                        </label>
                        <input
                          type="number"
                          value={whaleForm.stopLossTimeout}
                          onChange={(e) => handleWhaleFormChange('stopLossTimeout', parseInt(e.target.value))}
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white focus:outline-none focus:border-[#06777F]"
                        />
                      </div>

                      {/* Allowed Assets */}
                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-white mb-2">
                          Ativos Permitidos (separados por vírgula)
                        </label>
                        <input
                          type="text"
                          value={whaleForm.allowedAssets}
                          onChange={(e) => handleWhaleFormChange('allowedAssets', e.target.value)}
                          placeholder="BTC,ETH,TRUMP"
                          className="w-full px-4 py-2 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F]"
                        />
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={saveStatus === 'saving' || !whaleForm.address || !whaleForm.name}
                      className="w-full py-3 px-4 bg-gradient-to-r from-[#06777F] to-[#FB4629] text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                    >
                      {saveStatus === 'saving' ? '⏳ Adicionando...' : '➕ Adicionar Baleia'}
                    </button>
                  </form>
                </div>

                {/* Existing Whales List */}
                <div className="bg-gradient-to-br from-[#1A1F2E] to-[#0F1419] border border-[#06777F]/20 rounded-xl p-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Baleias Monitoradas</h2>
                  <p className="text-gray-400">Aqui aparecerão as baleias adicionadas</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

