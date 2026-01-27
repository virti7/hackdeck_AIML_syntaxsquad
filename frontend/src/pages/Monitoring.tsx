import React from 'react';
import Header from '../components/Header';
import MapView from '../components/MapView';
import { School, Hospital, MapPin, AlertTriangle, Clock, Shield } from 'lucide-react';

export default function Monitoring() {
  const sensitiveAreas = [
    {
      id: 1,
      name: 'Central Elementary School',
      type: 'School',
      riskLevel: 'Low',
      lastIncident: '12 days ago',
      activeHours: '7:00 AM - 4:00 PM',
      icon: School,
      status: 'Secure'
    },
    {
      id: 2,
      name: 'City General Hospital',
      type: 'Hospital',
      riskLevel: 'Medium',
      lastIncident: '3 days ago',
      activeHours: '24/7',
      icon: Hospital,
      status: 'Monitored'
    },
    {
      id: 3,
      name: 'Metro Transit Hub',
      type: 'Transit',
      riskLevel: 'High',
      lastIncident: '1 day ago',
      activeHours: '5:00 AM - 12:00 AM',
      icon: MapPin,
      status: 'Alert'
    }
  ];

  const accidentProneAreas = [
    {
      id: 1,
      location: 'Highway 12 & Main Street',
      accidentCount: 23,
      severity: 'High',
      commonCause: 'Poor visibility during rain',
      timePattern: 'Morning rush hour (7-9 AM)',
      recommendation: 'Install additional lighting and warning signs'
    },
    {
      id: 2,
      location: 'University Ave & 5th Street',
      accidentCount: 18,
      severity: 'Medium',
      commonCause: 'Pedestrian crossing violations',
      timePattern: 'Evening hours (5-7 PM)',
      recommendation: 'Deploy crossing guard during peak hours'
    },
    {
      id: 3,
      location: 'Industrial Blvd Curve',
      accidentCount: 15,
      severity: 'Medium',
      commonCause: 'Speeding in construction zone',
      timePattern: 'Late night (10 PM - 2 AM)',
      recommendation: 'Increase speed enforcement patrols'
    }
  ];

  const overlapZones = [
    {
      id: 1,
      area: 'Downtown Transit District',
      crimeRisk: 'High',
      accidentRisk: 'Medium',
      description: 'High foot traffic area with both crime and traffic safety concerns',
      priority: 'Critical'
    },
    {
      id: 2,
      area: 'University Campus Perimeter',
      crimeRisk: 'Medium',
      accidentRisk: 'High',
      description: 'Student safety zone with pedestrian accident risks',
      priority: 'High'
    }
  ];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'text-red-600 bg-red-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'Low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Alert': return 'text-red-600 bg-red-50';
      case 'Monitored': return 'text-yellow-600 bg-yellow-50';
      case 'Secure': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Safety Monitoring Dashboard</h1>
            <p className="text-gray-600 mt-2">Continuous oversight of sensitive areas and accident-prone zones</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Monitoring Map */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Safety Monitoring Map</h2>
                <MapView mode="accident" height="h-96" />
              </div>

              {/* Accident-Prone Areas */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Accident-Prone Junctions</h2>
                <div className="space-y-4">
                  {accidentProneAreas.map((area) => (
                    <div key={area.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{area.location}</h3>
                          <div className="flex items-center space-x-3 mt-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(area.severity)}`}>
                              {area.severity} Risk
                            </span>
                            <span className="text-sm text-gray-600">{area.accidentCount} accidents</span>
                          </div>
                        </div>
                        <AlertTriangle className="h-5 w-5 text-orange-500" />
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Common Cause: </span>
                          <span className="text-gray-600">{area.commonCause}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Time Pattern: </span>
                          <span className="text-gray-600">{area.timePattern}</span>
                        </div>
                        <div className="bg-blue-50 rounded-lg p-3 mt-3">
                          <p className="text-xs font-medium text-blue-900 mb-1">Recommendation:</p>
                          <p className="text-xs text-blue-700">{area.recommendation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sensitive Areas Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Sensitive Areas</h2>
                <div className="space-y-4">
                  {sensitiveAreas.map((area) => {
                    const Icon = area.icon;
                    return (
                      <div key={area.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 bg-blue-50 rounded-lg">
                            <Icon className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{area.name}</h3>
                            <p className="text-sm text-gray-600">{area.type}</p>
                            
                            <div className="flex items-center space-x-2 mt-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(area.riskLevel)}`}>
                                {area.riskLevel} Risk
                              </span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(area.status)}`}>
                                {area.status}
                              </span>
                            </div>
                            
                            <div className="mt-3 space-y-1 text-xs text-gray-600">
                              <div className="flex items-center space-x-1">
                                <Clock className="h-3 w-3" />
                                <span>{area.activeHours}</span>
                              </div>
                              <div>
                                <span>Last incident: {area.lastIncident}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Overlap Zones */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Crime + Accident Overlap Zones</h3>
                <div className="space-y-4">
                  {overlapZones.map((zone) => (
                    <div key={zone.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{zone.area}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          zone.priority === 'Critical' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                        }`}>
                          {zone.priority}
                        </span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${getRiskColor(zone.crimeRisk)}`}>
                            Crime: {zone.crimeRisk}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs ${getRiskColor(zone.accidentRisk)}`}>
                            Accident: {zone.accidentRisk}
                          </span>
                        </div>
                        
                        <p className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                          {zone.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Time-based Risk Indicator */}
              <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Risk Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Overall Safety Index</span>
                    <span className="text-sm font-medium text-yellow-600">Moderate</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Active Monitoring</span>
                    <span className="text-sm font-medium text-green-600">All Systems</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Emergency Response</span>
                    <span className="text-sm font-medium text-blue-600">Ready</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}