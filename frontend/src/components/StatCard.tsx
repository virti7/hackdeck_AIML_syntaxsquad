import React from 'react';
import { type LucideProps } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<LucideProps>;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  color?: 'blue' | 'red' | 'green' | 'yellow' | 'purple';
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  color = 'blue'
}) => {
  const colorStyles = {
    blue: { icon: 'text-blue-600 bg-blue-50', trend: 'text-blue-600' },
    red: { icon: 'text-red-600 bg-red-50', trend: 'text-red-600' },
    green: { icon: 'text-green-600 bg-green-50', trend: 'text-green-600' },
    yellow: { icon: 'text-yellow-600 bg-yellow-50', trend: 'text-yellow-600' },
    purple: { icon: 'text-purple-600 bg-purple-50', trend: 'text-purple-600' }
  };

  const currentStyle = colorStyles[color];

  return (
    <div className="group p-6 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
        <Icon className={`h-24 w-24 ${currentStyle.trend}`} />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-2.5 rounded-lg ${currentStyle.icon}`}>
            <Icon className="h-6 w-6" />
          </div>
          {trend && (
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-red-50 text-red-700' :
                trend === 'down' ? 'bg-green-50 text-green-700' :
                  'bg-gray-100 text-gray-600'
              }`}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '•'} {trendValue?.split(' ')[0]}
            </span>
          )}
        </div>

        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 tracking-tight">{value}</h3>

          {trendValue && (
            <p className="text-xs text-gray-400 mt-2 font-medium">
              {trendValue}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatCard;