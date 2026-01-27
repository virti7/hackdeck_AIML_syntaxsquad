import React from "react";
import {
  MapPin,
  AlertTriangle,
  Shield,
  Clock,
  Users
} from "lucide-react";

interface MapViewProps {
  mode?: "live" | "prediction" | "deployment" | "accident" | "women";
  height?: string;
}

const MapView: React.FC<MapViewProps> = ({
  mode = "live",
  height = "h-96",
}) => {
  const getModeConfig = () => {
    switch (mode) {
      case "prediction":
        return {
          title: "Predicted Crime Hotspots (Next 24h)",
          color: "bg-orange-500",
          icon: Clock,
        };
      case "deployment":
        return {
          title: "Patrol Deployment Zones",
          color: "bg-blue-500",
          icon: Shield,
        };
      case "accident":
        return {
          title: "Accident-Prone Areas",
          color: "bg-yellow-500",
          icon: AlertTriangle,
        };
      case "women":
        return {
          title: "Women Safety & Nirbhaya Coverage",
          color: "bg-pink-600",
          icon: Users,
        };
      default:
        return {
          title: "Live Crime Hotspots",
          color: "bg-red-500",
          icon: MapPin,
        };
    }
  };

  const config = getModeConfig();
  const Icon = config.icon;

  return (
    <div className={`bg-slate-100 rounded-lg border relative ${height}`}>
      {/* LEGEND */}
      <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-md p-3 w-60">
        <div className="flex items-center space-x-2 mb-2">
          <Icon className="h-5 w-5 text-slate-600" />
          <span className="text-sm font-medium text-slate-700">
            {config.title}
          </span>
        </div>

        <div className="space-y-1 text-xs text-slate-600">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${config.color}`}></div>
            <span>High Risk</span>
          </div>
          <div className="flex items-center space-x-2">
            <div
              className={`w-3 h-3 rounded-full ${config.color} opacity-60`}
            ></div>
            <span>Medium Risk</span>
          </div>
          <div className="flex items-center space-x-2">
            <div
              className={`w-3 h-3 rounded-full ${config.color} opacity-30`}
            ></div>
            <span>Low Risk</span>
          </div>

          {mode === "women" && (
            <>
              <div className="flex items-center space-x-2 mt-2">
                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                <span>Nirbhaya Van</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MAP BACKGROUND */}
      <div className="w-full h-full relative overflow-hidden rounded-lg">
        <img
          src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200"
          alt="City Map"
          className="w-full h-full object-cover opacity-40"
        />

        {/* GENERIC HOTSPOTS */}
        <div
          className={`absolute top-1/4 left-1/3 w-6 h-6 ${config.color} rounded-full opacity-80 animate-pulse`}
        ></div>
        <div
          className={`absolute top-1/2 right-1/4 w-4 h-4 ${config.color} rounded-full opacity-60 animate-pulse`}
        ></div>

        {/* WOMEN SAFETY ZONES */}
        {mode === "women" && (
          <>
            {/* Unsafe zone */}
            <div className="absolute top-1/3 left-1/2 w-8 h-8 bg-pink-600 rounded-full opacity-70 animate-pulse"></div>

            {/* Another unsafe zone */}
            <div className="absolute bottom-1/4 left-1/4 w-6 h-6 bg-pink-600 rounded-full opacity-60 animate-pulse"></div>

            {/* Nirbhaya Vans */}
            <div className="absolute top-1/2 left-2/3 w-4 h-4 bg-blue-600 rounded-full"></div>
            <div className="absolute bottom-1/3 right-1/3 w-4 h-4 bg-blue-600 rounded-full"></div>
          </>
        )}
      </div>
    </div>
  );
};

export default MapView;