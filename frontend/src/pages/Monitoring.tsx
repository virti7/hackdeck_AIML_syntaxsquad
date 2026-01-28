import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import MapView from '../components/MapView';
import { AlertTriangle, Shield, Radio, MapPin } from 'lucide-react';

export default function Monitoring() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Law Enforcement Data
  const [patrolRecommendations, setPatrolRecommendations] = useState<any[]>([]);
  const [activeCitiesList, setActiveCitiesList] = useState<string[]>([]);

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // 1. Fetch Active Cities
        const citiesRes = await fetch('http://localhost:8000/analytics/active-cities');
        if (citiesRes.ok) setActiveCitiesList(await citiesRes.json());

        // 2. Fetch Patrol Recommendations (Derived Use Case)
        const recsRes = await fetch('http://localhost:8000/analytics/patrol-recommendations');
        if (recsRes.ok) setPatrolRecommendations(await recsRes.json());

        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Dashboard Header */}
          <div className="mb-8 flex flex-col md:flex-row md:justify-between md:items-center bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-600">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Shield className="h-8 w-8 text-blue-600" />
                Law Enforcement Command Center
              </h1>
              <p className="text-gray-600 mt-1">Real-time Accident Monitoring & Patrol Allocation</p>
            </div>
            <div className="mt-4 md:mt-0 flex gap-4 text-sm">
              <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                Live Data Feed
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

            {/* Left Sidebar: Active Cities */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-5 h-96 overflow-hidden flex flex-col">
                <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-gray-500" />
                  Monitored Cities
                </h2>
                <p className="text-xs text-gray-500 mb-4">Cities successfully reporting real-time accident data.</p>

                <div className="overflow-y-auto flex-1 pr-2 space-y-2">
                  {activeCitiesList.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">No cities online</p>
                  ) : (
                    activeCitiesList.map((city, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded border border-gray-100">
                        <span className="text-sm font-medium text-gray-700">{city}</span>
                        <span className="h-2 w-2 rounded-full bg-green-500"></span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Stats Summary */}
              <div className="bg-blue-600 text-white rounded-lg shadow-sm p-5 mt-6">
                <h3 className="font-semibold text-blue-100 uppercase text-xs tracking-wider mb-1">Total Active Zones</h3>
                <div className="text-3xl font-bold">{patrolRecommendations.length}</div>
                <div className="text-sm text-blue-200 mt-2">Requiring Police Attention</div>
              </div>
            </div>

            {/* Main Content: Map & Recommendations */}
            <div className="lg:col-span-3 space-y-8">

              {/* Map */}
              <div className="bg-white rounded-lg shadow-sm p-1">
                <MapView
                  mode="combined"
                  height="h-80"
                  layers={['accidents', 'safe']}
                />
              </div>

              {/* Priority Patrol Deployments (Use Case) */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Radio className="h-6 w-6 text-indigo-600" />
                    Priority Patrol Allocations
                  </h2>
                  <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    AI-Derived Recommendations
                  </span>
                </div>

                <div className="space-y-4">
                  {loading && (
                    <div className="text-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                      <p className="mt-3 text-gray-500">Analyzing patrol routes...</p>
                    </div>
                  )}

                  {!loading && patrolRecommendations.length === 0 && (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                      <p className="text-gray-500">No active incidents requiring deployment.</p>
                    </div>
                  )}

                  {!loading && patrolRecommendations.map((rec) => (
                    <div key={rec.id} className={`border-l-4 rounded-r-lg p-5 shadow-sm transition-all hover:shadow-md ${rec.priority === 'URGENT' ? 'border-red-500 bg-red-50/30' : 'border-orange-500 bg-white'}`}>
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">

                        {/* Incident Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {rec.priority === 'URGENT' && (
                              <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded animate-pulse">
                                URGENT
                              </span>
                            )}
                            <span className="text-xs font-mono text-gray-500 uppercase tracking-wide">
                              {rec.type}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-900">{rec.location}</h3>
                          <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-semibold">Unit Required:</span> {rec.unit_required}
                            </div>
                            <div>
                              <span className="font-semibold">Risk Score:</span> {rec.risk_score}/10
                            </div>
                          </div>
                        </div>

                        {/* Action Box */}
                        <div className="bg-white border border-gray-200 p-3 rounded-lg min-w-[250px] shadow-sm">
                          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Recommended Action</p>
                          <p className={`font-bold ${rec.priority === 'URGENT' ? 'text-red-700' : 'text-orange-700'}`}>
                            {rec.recommended_action}
                          </p>
                          <button className="mt-3 w-full bg-gray-900 text-white text-xs py-2 rounded hover:bg-gray-800 transition-colors">
                            DISPATCH UNIT
                          </button>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}