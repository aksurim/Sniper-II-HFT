import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Menu, X, LogOut, Activity, Settings, TrendingUp } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-[#1A1F2E] border-b border-[#06777F]/20 z-40 flex items-center justify-between px-6">
        {/* Left Side */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-[#06777F]/20 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#06777F] to-[#FB4629] flex items-center justify-center">
              <Activity className="w-5 h-5 text-white animate-pulse" />
            </div>
            <span className="hidden sm:inline font-bold">
              <span className="text-[#06777F]">Sniper</span>
              <span className="text-white">II</span>
            </span>
          </Link>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* Status Indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#06777F]/10 rounded-lg">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs text-gray-400">Sistema Ativo</span>
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-3 pl-3 border-l border-[#06777F]/20">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-white truncate">{user?.email}</p>
              <p className="text-xs text-gray-500">Premium</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-gray-400 hover:text-red-400"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Sidebar (Mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 top-16 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <Sidebar isOpen={sidebarOpen} />
    </>
  );
};

interface SidebarProps {
  isOpen?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = true }) => {
  const location = useLocation();

  const menuItems = [
    {
      label: 'Dashboard',
      icon: Activity,
      path: '/dashboard',
      color: 'text-blue-400',
    },
    {
      label: 'Paper Trading',
      icon: TrendingUp,
      path: '/paper-trading',
      color: 'text-green-400',
    },
    {
      label: 'Configuração',
      icon: Settings,
      path: '/config',
      color: 'text-orange-400',
    },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside
      className={`fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-[#1A1F2E] border-r border-[#06777F]/20 transition-all duration-300 z-20 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:z-0`}
    >
      <div className="p-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                active
                  ? 'bg-[#06777F]/30 border border-[#06777F] text-white'
                  : 'hover:bg-[#06777F]/10 text-gray-400 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'animate-pulse' : ''}`} />
              <span className="font-medium">{item.label}</span>
              {active && (
                <div className="ml-auto w-2 h-2 rounded-full bg-[#06777F] animate-pulse"></div>
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-[#06777F]/20">
        <div className="bg-[#0F1419] rounded-lg p-4 text-center">
          <p className="text-xs text-gray-500 mb-2">Versão</p>
          <p className="text-sm font-bold text-[#06777F]">1.0 Beta</p>
          <p className="text-xs text-gray-600 mt-2">HFT Ready</p>
        </div>
      </div>
    </aside>
  );
};

