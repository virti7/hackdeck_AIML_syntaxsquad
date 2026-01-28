import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import MapView from "../components/MapView";
import StatCard from "../components/StatCard";
import AIInsightCard from "../components/AIInsightCard";
import {
  Shield,
  AlertTriangle,
  TrendingUp,
  MapPin,
  Clock,
  Users,
  AlertCircle
} from "lucide-react";

interface DashboardStats {
  riskIndex: string;
  activeHotspots: number;
  highRiskZones: number;
  activeAlerts: number;
}

export default function Home() {
  const [mapMode, setMapMode] = useState<
    "live" | "prediction" | "deployment" | "accident" | "women"
  >("live");

  const [stats, setStats] = useState<DashboardStats>({
    riskIndex: "0.0/10",
    activeHotspots: 0,
    highRiskZones: 0,
    activeAlerts: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:8000/api/overview/stats");
      if (!response.ok) throw new Error("Failed to fetch dashboard stats");
      const data = await response.json();
      setStats(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Command Center Overview
              </h1>
              <p className="text-gray-600 mt-2">
                Real-time operational awareness and AI-driven insights
              </p>
            </div>
            <button
              onClick={fetchDashboardStats}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Refresh Stats
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
              <AlertCircle className="h-5 w-5 mr-3" />
              <span>{error}. Is the backend running?</span>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="City-wide Risk Index"
              value={loading ? "..." : stats.riskIndex}
              icon={Shield}
              trend="up"
              trendValue="0.3 from yesterday"
              color="red"
            />
            <StatCard
              title="Active Hotspots"
              value={loading ? "..." : stats.activeHotspots.toString()}
              icon={MapPin}
              trend="down"
              trendValue="2 fewer than yesterday"
              color="yellow"
            />
            <StatCard
              title="High-Risk Zones (24h)"
              value={loading ? "..." : stats.highRiskZones.toString()}
              icon={TrendingUp}
              trend="up"
              trendValue="3 new predictions"
              color="purple"
            />
            <StatCard
              title="Active Alerts"
              value={loading ? "..." : stats.activeAlerts.toString()}
              icon={AlertTriangle}
              trend="stable"
              trendValue="No change"
              color="blue"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Map */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Crime & Safety Intelligence Map
                  </h2>

                  {/* MAP MODE BUTTONS */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setMapMode("live")}
                      className={`px-3 py-1 rounded-md text-sm ${mapMode === "live"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 text-gray-700"
                        }`}
                    >
                      Live
                    </button>

                    <button
                      onClick={() => setMapMode("prediction")}
                      className={`px-3 py-1 rounded-md text-sm ${mapMode === "prediction"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 text-gray-700"
                        }`}
                    >
                      Prediction
                    </button>

                    <button
                      onClick={() => setMapMode("deployment")}
                      className={`px-3 py-1 rounded-md text-sm ${mapMode === "deployment"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 text-gray-700"
                        }`}
                    >
                      Deployment
                    </button>

                    <button
                      onClick={() => setMapMode("women")}
                      className={`px-3 py-1 rounded-md text-sm ${mapMode === "women"
                          ? "bg-pink-600 text-white"
                          : "bg-pink-100 text-pink-700"
                        }`}
                    >
                      Women Safety
                    </button>
                  </div>
                </div>

                {/* MAP */}
                <MapView mode={mapMode} height="h-[500px]" />
              </div>
            </div>

            {/* AI Insights */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  AI Insights
                </h2>
                <div className="space-y-4">
                  <AIInsightCard
                    title="Downtown Crime Surge"
                    insight="High probability of theft incidents in downtown area between 6–9 PM today"
                    confidence={87}
                    factors={[
                      "3x increase in theft reports last week",
                      "Friday evening peak activity",
                      "Reduced patrol presence detected",
                    ]}
                    action="Deploy 2 additional patrol units to downtown sector"
                  />

                  <AIInsightCard
                    title="Women Safety Alert"
                    insight="High night-time vulnerability detected near transit hubs"
                    confidence={81}
                    factors={[
                      "Repeated FIRs involving women after 9 PM",
                      "Low patrol density",
                      "Poor street lighting",
                    ]}
                    action="Deploy Nirbhaya van between 8 PM – 2 AM"
                  />
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <button className="w-full text-left p-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <div>
                        <p className="font-medium text-red-900">
                          View Critical Alerts
                        </p>
                        <p className="text-sm text-red-600">
                          {stats.activeAlerts} require immediate attention
                        </p>
                      </div>
                    </div>
                  </button>

                  <button className="w-full text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-900">
                          Deploy Patrols
                        </p>
                        <p className="text-sm text-blue-600">
                          {stats.highRiskZones} zones need coverage
                        </p>
                      </div>
                    </div>
                  </button>

                  <button className="w-full text-left p-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="font-medium text-purple-900">
                          View Predictions
                        </p>
                        <p className="text-sm text-purple-600">
                          Next 24h forecast ready
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
