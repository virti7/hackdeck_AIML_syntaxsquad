import React from 'react';
import Header from '../components/Header';
import MapView from '../components/MapView';
import { Users, Clock, MapPin, Route, Shield } from 'lucide-react';

export default function Deployment() {
  const deploymentZones = [
    {
      id: 1,
      zone: 'Downtown Sector A',
      priority: 'Critical',
      timeWindow: '6:00 PM - 10:00 PM',
      unitsNeeded: 3,
      reason: 'Predicted crime surge based on historical patterns and current events',
      route: 'Main St → Commerce Ave → Central Plaza',
      estimatedCoverage: '85%'
    },
    {
      id: 2,
      zone: 'Highway Junction 12',
      priority: 'High',
      timeWindow: '7:00 AM - 9:00 AM',
      unitsNeeded: 2,
      reason: 'Traffic accident prevention during morning rush hour',
      route: 'Highway 12 → Exit 15 → Service Road',
      estimatedCoverage: '92%'
    },
    {
      id: 3,
      zone: 'University District',
      priority: 'Medium',
      timeWindow: '10:00 PM - 2:00 AM',
      unitsNeeded: 2,
      reason: 'Weekend nightlife activity monitoring and incident prevention',
      route: 'Campus Ave → Student Center → Greek Row',
      estimatedCoverage: '78%'
    },
    {
      id: 4,
      zone: 'Industrial Zone East',
      priority: 'Medium',
      timeWindow: '11:00 PM - 5:00 AM',
      unitsNeeded: 1,
      reason: 'Burglary prevention in low-surveillance commercial area',
      route: 'Industrial Blvd → Warehouse District',
      estimatedCoverage: '65%'
    }
  ];

  const checkpoints = [
    {
      id: 1,
      location: 'Bridge Street Intersection',
      type: 'DUI Checkpoint',
      recommendedTime: '9:00 PM - 1:00 AM',
      reason: 'High alcohol-related incident area on weekends'
    },
    {
      id: 2,
      location: 'School Zone - Elementary 5',
      type: 'Speed Control',
      recommendedTime: '7:30 AM - 8:30 AM',
      reason: 'School zone safety during drop-off hours'
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Patrol Deployment Optimization</h1>
            <p className="text-gray-600 mt-2">AI-recommended patrol assignments and strategic positioning</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Deployment Map */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Deployment Strategy Map</h2>
                <MapView mode="deployment" height="h-96" />
              </div>

              {/* Deployment Summary */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Deployment Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <Users className="h-8 w-8 text-blue-600" />
                      <div>
                        <p className="text-2xl font-bold text-blue-900">8</p>
                        <p className="text-sm text-blue-600">Total Units Needed</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <Shield className="h-8 w-8 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold text-green-900">82%</p>
                        <p className="text-sm text-green-600">Coverage Efficiency</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-8 w-8 text-purple-600" />
                      <div>
                        <p className="text-2xl font-bold text-purple-900">4</p>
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
                <div className="space-y-4">
                  {deploymentZones.map((zone) => (
                    <div key={zone.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{zone.zone}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(zone.priority)}`}>
                              {zone.priority}
                            </span>
                            <span className="text-xs text-gray-600">{zone.unitsNeeded} units</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Clock className="h-4 w-4" />
                          <span>{zone.timeWindow}</span>
                        </div>
                        
                        <div className="flex items-start space-x-2 text-gray-600">
                          <Route className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <span>{zone.route}</span>
                        </div>
                        
                        <div className="bg-blue-50 rounded-lg p-3 mt-3">
                          <p className="text-xs font-medium text-blue-900 mb-1">AI Recommendation:</p>
                          <p className="text-xs text-blue-700">{zone.reason}</p>
                          <p className="text-xs text-blue-600 mt-1">Coverage: {zone.estimatedCoverage}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Traffic Checkpoints */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Checkpoints</h3>
                <div className="space-y-4">
                  {checkpoints.map((checkpoint) => (
                    <div key={checkpoint.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{checkpoint.location}</h4>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          {checkpoint.type}
                        </span>
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Clock className="h-4 w-4" />
                          <span>{checkpoint.recommendedTime}</span>
                        </div>
                        <p className="text-xs text-gray-600 bg-gray-50 rounded p-2 mt-2">
                          {checkpoint.reason}
                        </p>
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