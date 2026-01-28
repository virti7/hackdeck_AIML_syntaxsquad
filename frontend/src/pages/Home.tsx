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
    fetchAIInsights();
  }, []);

  const [aiInsights, setAiInsights] = useState([]);
  const [aiLoading, setAiLoading] = useState(true);

  const fetchAIInsights = async () => {
    try {
      setAiLoading(true);
      const res = await fetch('http://localhost:8000/api/ai/live-insights');
      if (res.ok) {
        const data = await res.json();
        setAiInsights(data);
      }
    } catch (e) {
      console.error("AI Fetch Error", e);
    } finally {
      setAiLoading(false);
    }
  };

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
    <div className="min-h-screen bg-gray-50/50">
      <Header />

      <main className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                Command Center Overview
              </h1>
              <p className="text-gray-500 mt-2 text-lg">
                Real-time operational awareness and AI-driven insights
              </p>
            </div>

            <button
              onClick={() => { fetchDashboardStats(); fetchAIInsights(); }}
              className="group flex items-center px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all text-sm font-medium"
            >
              <span className={`mr-2 transition-transform duration-700 ${loading ? 'animate-spin' : 'group-hover:rotate-180'}`}>
                <Clock className="h-4 w-4" />
              </span>
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center text-red-700 animate-fade-in shadow-sm">
              <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
              <span className="font-medium">{error}. Is the backend running?</span>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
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
            {/* Main Map Column */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1 overflow-hidden">
                <div className="p-4 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center">
                    <MapPin className="h-5 w-5 mr-2 text-primary" />
                    Crime & Safety Map
                  </h2>

                  {/* Segmented Control for Map Mode */}
                  <div className="flex bg-gray-100/50 p-1 rounded-lg">
                    {[
                      { id: "live", label: "Live" },
                      { id: "prediction", label: "Prediction" },
                      { id: "deployment", label: "Deployment" },
                      { id: "women", label: "Women Safety" }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => setMapMode(mode.id as any)}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${mapMode === mode.id
                          ? "bg-white text-gray-900 shadow-sm ring-1 ring-black/5"
                          : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                          }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Map Container */}
                <div className="relative z-0">
                  <MapView mode={mapMode} height="h-[600px]" />
                </div>
              </div>
            </div>

            {/* Right Column: Insights & Actions */}
            <div className="space-y-8">
              {/* AI Insights Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2 text-indigo-600" />
                    AI Intelligence
                  </h2>
                  <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wide">
                    Live Gemini 1.5 Analysis
                  </span>
                </div>

                <div className="space-y-4">
                  {aiLoading ? (
                    <div className="space-y-4">
                      <div className="h-32 bg-gray-100 rounded-xl animate-pulse"></div>
                      <div className="h-32 bg-gray-100 rounded-xl animate-pulse"></div>
                    </div>
                  ) : (
                    aiInsights.length > 0 ? (
                      aiInsights.map((insight: any, idx: number) => (
                        <AIInsightCard
                          key={idx}
                          title={insight.title}
                          insight={insight.insight}
                          confidence={insight.confidence}
                          factors={insight.factors}
                          action={insight.action}
                        />
                      ))
                    ) : (
                      <div className="p-4 bg-gray-50 text-gray-500 rounded-xl text-center text-sm">
                        AI analysis temporarily unavailable. Check backend connection.
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Quick Actions Section */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-50">
                  <h3 className="text-lg font-bold text-gray-900">Quick Actions</h3>
                </div>

                <div className="p-4 space-y-3">
                  <button className="w-full text-left p-4 bg-gradient-to-r from-red-50 to-white border border-red-100 rounded-xl hover:shadow-md hover:border-red-200 transition-all group">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                        <AlertTriangle className="h-6 w-6 text-red-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 group-hover:text-red-700 transition-colors">
                          View Critical Alerts
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          <span className="font-semibold text-red-600">{stats.activeAlerts} alerts</span> require attention
                        </p>
                      </div>
                    </div>
                  </button>

                  <button className="w-full text-left p-4 bg-gradient-to-r from-blue-50 to-white border border-blue-100 rounded-xl hover:shadow-md hover:border-blue-200 transition-all group">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                        <Users className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                          Deploy Patrol Units
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          <span className="font-semibold text-blue-600">{stats.highRiskZones} high-risk zones</span> identified
                        </p>
                      </div>
                    </div>
                  </button>

                  <button className="w-full text-left p-4 bg-gradient-to-r from-purple-50 to-white border border-purple-100 rounded-xl hover:shadow-md hover:border-purple-200 transition-all group">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                        <Clock className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 group-hover:text-purple-700 transition-colors">
                          View Predictions
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          24h forecast model <span className="text-green-600 font-medium">ready</span>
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
