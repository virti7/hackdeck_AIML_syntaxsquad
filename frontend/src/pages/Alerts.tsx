import React, { useState } from 'react';
import Header from '../components/Header';
import AlertItem from '../components/AlertItem';
import { AlertTriangle, Filter, Bell, Clock } from 'lucide-react';

export default function Alerts() {
  const [selectedSeverity, setSelectedSeverity] = useState('all');

  const alerts = [
    {
      id: 1,
      severity: 'critical' as const,
      title: 'Multiple Armed Robberies Detected',
      description: 'Pattern of 3 armed robberies within 2-hour window in downtown area. Suspect vehicle identified.',
      location: 'Downtown Commercial District',
      time: '15 minutes ago'
    },
    {
      id: 2,
      severity: 'critical' as const,
      title: 'Traffic Accident Surge Alert',
      description: 'Unusual spike in traffic accidents on Highway 12. Weather conditions deteriorating.',
      location: 'Highway 12, Mile Marker 15-20',
      time: '23 minutes ago'
    },
    {
      id: 3,
      severity: 'high' as const,
      title: 'Crime Hotspot Activation',
      description: 'Riverside Park area showing elevated crime activity. 5 incidents reported in last 3 hours.',
      location: 'Riverside Park & Vicinity',
      time: '1 hour ago'
    },
    {
      id: 4,
      severity: 'high' as const,
      title: 'Patrol Gap Detected',
      description: 'University District has been without patrol coverage for 45 minutes during high-risk period.',
      location: 'University District',
      time: '1 hour ago'
    },
    {
      id: 5,
      severity: 'medium' as const,
      title: 'Vandalism Pattern Alert',
      description: 'Series of vandalism incidents following similar pattern. Possible coordinated activity.',
      location: 'Industrial Zone East',
      time: '2 hours ago'
    },
    {
      id: 6,
      severity: 'medium' as const,
      title: 'School Zone Speed Violations',
      description: 'Increased speeding violations detected in school zone during pickup hours.',
      location: 'Elementary School Zone 5',
      time: '3 hours ago'
    },
    {
      id: 7,
      severity: 'low' as const,
      title: 'Noise Complaint Cluster',
      description: 'Multiple noise complaints in residential area. Possible large gathering.',
      location: 'Residential Zone 12',
      time: '4 hours ago'
    }
  ];

  const severityFilters = [
    { id: 'all', label: 'All Alerts', count: alerts.length },
    { id: 'critical', label: 'Critical', count: alerts.filter(a => a.severity === 'critical').length },
    { id: 'high', label: 'High', count: alerts.filter(a => a.severity === 'high').length },
    { id: 'medium', label: 'Medium', count: alerts.filter(a => a.severity === 'medium').length },
    { id: 'low', label: 'Low', count: alerts.filter(a => a.severity === 'low').length }
  ];

  const filteredAlerts = selectedSeverity === 'all' 
    ? alerts 
    : alerts.filter(alert => alert.severity === selectedSeverity);

  const getSeverityStats = () => {
    const critical = alerts.filter(a => a.severity === 'critical').length;
    const high = alerts.filter(a => a.severity === 'high').length;
    const total = alerts.length;
    
    return { critical, high, total };
  };

  const stats = getSeverityStats();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Alert Management Center</h1>
            <p className="text-gray-600 mt-2">Real-time alerts and escalation management</p>
          </div>

          {/* Alert Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  <p className="text-sm text-gray-600">Total Active Alerts</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-red-50 rounded-lg">
                  <Bell className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">{stats.critical}</p>
                  <p className="text-sm text-gray-600">Critical Alerts</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-orange-50 rounded-lg">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-600">{stats.high}</p>
                  <p className="text-sm text-gray-600">High Priority</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <Filter className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">87%</p>
                  <p className="text-sm text-gray-600">Response Rate</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Filter className="h-5 w-5 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Filter by Severity</h3>
                </div>
                
                <div className="space-y-2">
                  {severityFilters.map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setSelectedSeverity(filter.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        selectedSeverity === filter.id
                          ? 'bg-blue-50 border-blue-200 text-blue-900'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{filter.label}</span>
                        <span className={`text-sm px-2 py-1 rounded-full ${
                          filter.id === 'critical' ? 'bg-red-100 text-red-800' :
                          filter.id === 'high' ? 'bg-orange-100 text-orange-800' :
                          filter.id === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          filter.id === 'low' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {filter.count}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full p-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-left">
                    <p className="font-medium text-red-900">Escalate Critical Alerts</p>
                    <p className="text-sm text-red-600">Notify command center</p>
                  </button>
                  
                  <button className="w-full p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-left">
                    <p className="font-medium text-blue-900">Generate Report</p>
                    <p className="text-sm text-blue-600">Export alert summary</p>
                  </button>
                  
                  <button className="w-full p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-left">
                    <p className="font-medium text-green-900">Mark All as Read</p>
                    <p className="text-sm text-green-600">Clear notifications</p>
                  </button>
                </div>
              </div>
            </div>

            {/* Alerts List */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {selectedSeverity === 'all' ? 'All Alerts' : `${selectedSeverity.charAt(0).toUpperCase() + selectedSeverity.slice(1)} Priority Alerts`}
                  </h2>
                  <span className="text-sm text-gray-600">
                    Showing {filteredAlerts.length} of {alerts.length} alerts
                  </span>
                </div>
                
                <div className="space-y-4">
                  {filteredAlerts.map((alert) => (
                    <AlertItem
                      key={alert.id}
                      severity={alert.severity}
                      title={alert.title}
                      description={alert.description}
                      location={alert.location}
                      time={alert.time}
                    />
                  ))}
                </div>
                
                {filteredAlerts.length === 0 && (
                  <div className="text-center py-12">
                    <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No alerts found for the selected severity level.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}