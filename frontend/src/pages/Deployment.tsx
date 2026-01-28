import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import MapView from '../components/MapView';
import { Users, Clock, MapPin, Route, Shield, AlertCircle } from 'lucide-react';

interface DeploymentZone {
  city: string;
  area: string;
  latitude: number;
  longitude: number;
  priority: string;
  color: string;
  risk_score: number;
  explanation: string;
  // Synthetic fields for UI compatibility
  unitsNeeded?: number;
  timeWindow?: string;
  route?: string;
  estimatedCoverage?: string;
}

export default function Deployment() {
  const [deploymentZones, setDeploymentZones] = useState<DeploymentZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDeploymentData();
  }, []);

  const fetchDeploymentData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/patrol/deploy');
      if (!response.ok) throw new Error('Failed to fetch deployment data');
      const data = await response.json();

      // Enrich data with synthetic fields for UI if they don't exist
      const enrichedZones = data.zones.map((zone: any) => ({
        ...zone,
        unitsNeeded: zone.priority === 'IMMEDIATE' ? 3 : zone.priority === 'HIGH' ? 2 : 1,
        timeWindow: '6:00 PM - 10:00 PM', // Mocked time window as backend doesn't provide it yet
        route: `${zone.area} Perimeter Patrol`,
        estimatedCoverage: `${Math.floor(70 + Math.random() * 25)}%`
      }));

      setDeploymentZones(enrichedZones);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toUpperCase()) {
      case 'IMMEDIATE':
      case 'CRITICAL': return 'bg-red-100 text-red-800 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'MEDIUM':
      case 'ROUTINE': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const totalUnits = deploymentZones.reduce((sum, zone) => sum + (zone.unitsNeeded || 0), 0);
  const avgCoverage = deploymentZones.length > 0
    ? Math.round(deploymentZones.reduce((sum, zone) => sum + parseInt(zone.estimatedCoverage || '0'), 0) / deploymentZones.length)
    : 0;
  const priorityZonesCount = deploymentZones.filter(z => z.priority === 'IMMEDIATE' || z.priority === 'HIGH').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Patrol Deployment Optimization</h1>
              <p className="text-gray-600 mt-2">AI-recommended patrol assignments and strategic positioning</p>
            </div>
            <button
              onClick={fetchDeploymentData}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Refresh Data
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
              <AlertCircle className="h-5 w-5 mr-3" />
              <span>{error}. Is the backend running?</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Deployment Map */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Deployment Strategy Map</h2>
                <MapView mode="deployment" height="h-[500px]" />
              </div>

              {/* Deployment Summary */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Deployment Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <Users className="h-8 w-8 text-blue-600" />
                      <div>
                        <p className="text-2xl font-bold text-blue-900">{loading ? '...' : totalUnits}</p>
                        <p className="text-sm text-blue-600">Total Units Needed</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <Shield className="h-8 w-8 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold text-green-900">{loading ? '...' : `${avgCoverage}%`}</p>
                        <p className="text-sm text-green-600">Coverage Efficiency</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-8 w-8 text-purple-600" />
                      <div>
                        <p className="text-2xl font-bold text-purple-900">{loading ? '...' : priorityZonesCount}</p>
                        <p className="text-sm text-purple-600">Priority Zones</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Deployment Recommendations */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Priority Deployments</h2>
                <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2">
                  {loading ? (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : deploymentZones.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No deployment zones identified.</p>
                  ) : (
                    deploymentZones.map((zone, idx) => (
                      <div key={idx} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">{zone.area}</h3>
                            <p className="text-xs text-gray-500">{zone.city}</p>
                            <div className="flex items-center space-x-2 mt-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${getPriorityColor(zone.priority)}`}>
                                {zone.priority}
                              </span>
                              <span className="text-xs text-gray-600">{zone.unitsNeeded} units</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 text-sm">
                          <div className="flex items-center space-x-2 text-gray-600 text-xs">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{zone.timeWindow}</span>
                          </div>

                          <div className="flex items-start space-x-2 text-gray-600 text-xs">
                            <Route className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                            <span>{zone.route}</span>
                          </div>

                          <div className="bg-blue-50 rounded-lg p-3 mt-3 border border-blue-100">
                            <p className="text-[10px] font-bold text-blue-900 mb-1 uppercase tracking-wider">AI Recommendation</p>
                            <p className="text-xs text-blue-700 leading-relaxed">{zone.explanation}</p>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-[10px] text-blue-600 font-medium">Risk Score: {zone.risk_score}</span>
                              <span className="text-[10px] text-blue-600 font-medium">Coverage: {zone.estimatedCoverage}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
