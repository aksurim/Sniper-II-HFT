import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { AlertCircle, LogIn, Loader } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!email || !password) {
        throw new Error('Email e senha são obrigatórios');
      }

      await login(email, password);

      if (rememberMe) {
        localStorage.setItem('rememberEmail', email);
      }

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Falha ao fazer login. Verifique suas credenciais.');
      console.error('Erro de login:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F1419] via-[#1A1F2E] to-[#0F1419] flex items-center justify-center p-4">
      {/* Background Animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#06777F] opacity-20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#FB4629] opacity-10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-[#1A1F2E] border border-[#06777F]/30 rounded-xl shadow-2xl overflow-hidden">
          {/* Header with Gradient */}
          <div className="h-1 bg-gradient-to-r from-[#06777F] via-[#FB4629] to-[#DAF043]"></div>

          {/* Content */}
          <div className="p-8">
            {/* Logo/Title */}
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-bold mb-2">
                <span className="text-[#06777F]">Sniper</span>
                <span className="text-white"> II HFT</span>
              </h1>
              <p className="text-gray-400 text-sm">Copy-Trading de Alta Frequência</p>
              <div className="mt-3 flex justify-center gap-1">
                <div className="w-2 h-2 rounded-full bg-[#06777F] animate-pulse"></div>
                <div className="w-2 h-2 rounded-full bg-[#FB4629] animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 rounded-full bg-[#DAF043] animate-pulse" style={{ animationDelay: '0.4s' }}></div>
              </div>
              <p className="text-[#06777F] text-xs mt-2 font-semibold tracking-wider">SISTEMA ATIVO</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  disabled={isLoading}
                  className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F] transition-all disabled:opacity-50"
                />
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Senha
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  className="w-full px-4 py-3 bg-[#0F1419] border border-[#06777F]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#06777F] focus:ring-1 focus:ring-[#06777F] transition-all disabled:opacity-50"
                />
              </div>

              {/* Remember Me */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isLoading}
                  className="w-4 h-4 bg-[#0F1419] border border-[#06777F]/30 rounded cursor-pointer"
                />
                <label htmlFor="remember" className="ml-2 text-sm text-gray-400 cursor-pointer">
                  Lembrar-me
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-[#06777F] to-[#FB4629] text-white font-semibold rounded-lg hover:from-[#055f67] hover:to-[#e63a1f] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
              >
                {isLoading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Autenticando...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    Entrar
                  </>
                )}
              </button>
            </form>

            {/* Status Indicator */}
            <div className="mt-6 pt-6 border-t border-[#06777F]/20">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Backend Status:</span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-green-400">Conectado</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-[#0F1419] px-8 py-4 border-t border-[#06777F]/20">
            <p className="text-center text-gray-500 text-xs">
              Sniper II HFT v1.0 • {new Date().getFullYear()}
            </p>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-[#06777F]/10 border border-[#06777F]/30 rounded-lg">
          <p className="text-center text-gray-400 text-xs">
            <span className="text-[#06777F] font-semibold">Teste:</span> Use credenciais registradas ou crie uma nova conta
          </p>
        </div>
      </div>
    </div>
  );
};

