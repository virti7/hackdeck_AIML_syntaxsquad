import React from "react";
import {
  MapPin,
  AlertTriangle,
  Shield
} from "lucide-react";

interface MapViewProps {
  mode?: "live" | "prediction" | "deployment" | "accident" | "women" | "combined";
  height?: string;
  city?: string;
  timeRange?: number;
  riskLevel?: string;
  layers?: string[]; // Active layers for combined mode
}

const MapView: React.FC<MapViewProps> = ({
  mode = "live",
  height = "h-96",
  city,
  timeRange,
  riskLevel,
  layers,
}) => {

  const getModeConfig = () => {
    switch (mode) {
      case "combined":
        return {
          title: "Accidents & Safe Zones",
          color: "bg-purple-600",
          icon: Shield,
        };
      case "prediction":
        return {
          title: `Predicted Crime Hotspots (Next ${timeRange || 24}h)`,
          color: "bg-orange-500",
          icon: AlertTriangle,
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
          title: "Women Safety Risk Analysis",
          color: "bg-red-600",
          icon: AlertTriangle,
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

  const getMapUrl = () => {
    const baseUrl = "http://localhost:8000";
    let url = "";

    switch (mode) {
      case "live":
        url = `${baseUrl}/api/crime-map`;
        break;
      case "combined":
        url = `${baseUrl}/analytics/map/combined`;
        break;
      case "deployment":
        url = `${baseUrl}/patrol/map`;
        break;
      case "women":
        url = `${baseUrl}/api/women-safety/risk-map-html`;
        break;
      case "accident":
        url = `${baseUrl}/accidents/map-html`;
        break;
      default: // prediction
        url = `${baseUrl}/api/prediction-map`;
    }

    const params = new URLSearchParams();
    if (city && city !== "All Cities") {
      params.append("city", city);
    }
    if (mode === "prediction" && timeRange) {
      params.append("hours", timeRange.toString());
    }
    if (mode === "accident" && riskLevel && riskLevel !== "All") {
      params.append("risk", riskLevel);
    }
    if (mode === "combined" && layers) {
      params.append("layers", layers.join(','));
    }

    const queryString = params.toString();
    return queryString ? `${url}?${queryString}` : url;
  };

  return (
    <div className={`bg-slate-100 rounded-lg border relative ${height}`}>
      {/* LEGEND overlay can be hidden for combined mode as it has internal layer control */}
      {mode !== "combined" && (
        <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-md p-3 w-60">
          <div className="flex items-center space-x-2 mb-2">
            <Icon className="h-5 w-5 text-slate-600" />
            <span className="text-sm font-medium text-slate-700">
              {config.title}
            </span>
          </div>

          <div className="space-y-1 text-xs text-slate-600">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${mode === 'deployment' || mode === 'women' ? 'bg-red-600' : config.color}`}></div>
              <span>High Risk</span>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${mode === 'deployment' || mode === 'women' ? 'bg-orange-500' : config.color} ${mode === 'deployment' || mode === 'women' ? '' : 'opacity-60'}`}
              ></div>
              <span>Medium Risk</span>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${mode === 'deployment' || mode === 'women' ? 'bg-green-500' : config.color} ${mode === 'deployment' || mode === 'women' ? '' : 'opacity-30'}`}
              ></div>
              <span>Low Risk</span>
            </div>

          </div>
        </div>
      )}

      {/* MAP BACKGROUND */}
      <div className="w-full h-full relative overflow-hidden rounded-lg">
        <iframe
          src={getMapUrl()}
          className="w-full h-full border-0"
          title={`${mode} Map`}
        />
      </div>
    </div>
  );
};

export default MapView;