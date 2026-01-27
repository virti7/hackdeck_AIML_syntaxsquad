import React from 'react';
import { MapPin, AlertTriangle, Shield, Clock } from 'lucide-react';

interface MapViewProps {
  mode?: 'live' | 'prediction' | 'deployment' | 'accident';
  height?: string;
}

const MapView: React.FC<MapViewProps> = ({ mode = 'live', height = 'h-96' }) => {
  const getModeConfig = () => {
    switch (mode) {
      case 'prediction':
        return {
          title: 'Predicted Crime Hotspots (Next 24h)',
          color: 'bg-orange-500',
          icon: Clock
        };
      case 'deployment':
        return {
          title: 'Patrol Deployment Zones',
          color: 'bg-blue-500',
          icon: Shield
        };
      case 'accident':
        return {
          title: 'Accident-Prone Areas',
          color: 'bg-yellow-500',
          icon: AlertTriangle
        };
      default:
        return {
          title: 'Live Crime Hotspots',
          color: 'bg-red-500',
          icon: MapPin
        };
    }
  };

  const config = getModeConfig();
  const Icon = config.icon;

  return (
    <div className={`bg-slate-100 rounded-lg border relative ${height}`}>
      <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-md p-3">
        <div className="flex items-center space-x-2 mb-2">
          <Icon className="h-5 w-5 text-slate-600" />
          <span className="text-sm font-medium text-slate-700">{config.title}</span>
        </div>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${config.color}`}></div>
            <span className="text-xs text-slate-600">High Risk</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${config.color} opacity-60`}></div>
            <span className="text-xs text-slate-600">Medium Risk</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${config.color} opacity-30`}></div>
            <span className="text-xs text-slate-600">Low Risk</span>
          </div>
        </div>
      </div>

      {/* Mock map with hotspots */}
      <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg relative overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&h=600&fit=crop"
          alt="City map view"
          className="w-full h-full object-cover opacity-40"
        />
        
        {/* Mock hotspot markers */}
        <div className={`absolute top-1/4 left-1/3 w-6 h-6 ${config.color} rounded-full opacity-80 animate-pulse`}></div>
        <div className={`absolute top-1/2 right-1/4 w-4 h-4 ${config.color} rounded-full opacity-60 animate-pulse`}></div>
        <div className={`absolute bottom-1/3 left-1/2 w-5 h-5 ${config.color} rounded-full opacity-70 animate-pulse`}></div>
        <div className={`absolute top-3/4 left-1/4 w-3 h-3 ${config.color} rounded-full opacity-40 animate-pulse`}></div>
      </div>
    </div>
  );
};

export default MapView;