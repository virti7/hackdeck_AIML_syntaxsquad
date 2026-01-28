import React from 'react';
import { AlertTriangle, Clock, MapPin } from 'lucide-react';

interface AlertItemProps {
  severity: 'critical' | 'high' | 'medium' | 'low' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  location: string;
  time: string;
}

const AlertItem: React.FC<AlertItemProps> = ({
  severity,
  title,
  description,
  location,
  time
}) => {
  // Normalize severity to lowercase for comparison
  const normalizedSeverity = (severity as string).toLowerCase() as 'critical' | 'high' | 'medium' | 'low';

  const getSeverityConfig = () => {
    switch (normalizedSeverity) {
      case 'critical':
        return {
          color: 'border-red-500 bg-red-50',
          textColor: 'text-red-700',
          badgeColor: 'bg-red-500 text-white'
        };
      case 'high':
        return {
          color: 'border-orange-500 bg-orange-50',
          textColor: 'text-orange-700',
          badgeColor: 'bg-orange-500 text-white'
        };
      case 'medium':
        return {
          color: 'border-yellow-500 bg-yellow-50',
          textColor: 'text-yellow-700',
          badgeColor: 'bg-yellow-500 text-white'
        };
      default:
        return {
          color: 'border-blue-500 bg-blue-50',
          textColor: 'text-blue-700',
          badgeColor: 'bg-blue-500 text-white'
        };
    }
  };

  const config = getSeverityConfig();

  return (
    <div className={`p-4 rounded-lg border-l-4 ${config.color}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <AlertTriangle className={`h-5 w-5 mt-0.5 ${config.textColor}`} />
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.badgeColor}`}>
                {normalizedSeverity.toUpperCase()}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">{description}</p>
            <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <MapPin className="h-3 w-3" />
                <span>{location}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>{time}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertItem;