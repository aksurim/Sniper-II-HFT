import React from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  backgroundColor?: string;
  accentColor?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  backgroundColor = 'from-[#06777F] to-[#055f67]',
  accentColor = '[#06777F]',
}) => {
  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend === 'up') {
      return <TrendingUp className="w-4 h-4 text-green-400" />;
    } else if (trend === 'down') {
      return <TrendingDown className="w-4 h-4 text-red-400" />;
    }
    return <Activity className="w-4 h-4 text-gray-400" />;
  };

  const getTrendColor = () => {
    if (!trend) return 'text-gray-400';
    if (trend === 'up') return 'text-green-400';
    if (trend === 'down') return 'text-red-400';
    return 'text-gray-400';
  };

  return (
    <div className={`bg-gradient-to-br ${backgroundColor} p-6 rounded-xl border border-white/10 hover:border-white/20 transition-all hover:scale-105 hover:shadow-xl`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 bg-white/10 rounded-lg text-white`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 ${getTrendColor()}`}>
            {getTrendIcon()}
            <span className="text-xs font-bold">{trendValue || '0%'}</span>
          </div>
        )}
      </div>

      {/* Title */}
      <p className="text-white/70 text-sm font-medium mb-1">{title}</p>

      {/* Main Value */}
      <p className="text-3xl font-bold text-white mb-2">{value}</p>

      {/* Subtitle */}
      {subtitle && <p className="text-white/50 text-xs">{subtitle}</p>}

      {/* Animated Bottom Border */}
      <div className="mt-4 h-1 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full w-2/3 bg-white/30 rounded-full animate-pulse"></div>
      </div>
    </div>
  );
};

