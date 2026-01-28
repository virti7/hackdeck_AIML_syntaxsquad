import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { AlertCircle, AlertTriangle, CheckCircle, Clock, MapPin, TrendingUp } from 'lucide-react';

interface Alert {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  location: string;
  timestamp: string;
  status: 'active' | 'resolved';
  type: string;
}

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'resolved'>('all');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch alerts from backend
      const response = await fetch('http://localhost:8000/api/alerts');
      if (!response.ok) {
        // If backend doesn't have alerts endpoint, use mock data
        setAlerts(getMockAlerts());
      } else {
        const data = await response.json();
        setAlerts(Array.isArray(data) ? data : data.alerts || []);
      }
    } catch (err) {
      console.error('Error fetching alerts:', err);
      // Use mock data on error
      setAlerts(getMockAlerts());
    } finally {
      setLoading(false);
    }
  };

  const getMockAlerts = (): Alert[] => [
    {
      id: 'ALT-001',
      severity: 'critical',
      title: 'High Crime Activity Detected',
      description: 'Unusual spike in crime activity detected in downtown area',
      location: 'Downtown District',
      timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      status: 'active',
      type: 'Crime'
    },
    {
      id: 'ALT-002',
      severity: 'high',
      title: 'Traffic Accident Alert',
      description: 'Multiple vehicle collision on highway',
      location: 'Highway Route 5',
      timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
      status: 'active',
      type: 'Accident'
    },
    {
      id: 'ALT-003',
      severity: 'medium',
      title: 'Women Safety Alert',
      description: 'Alert issued for potential women safety incident',
      location: 'Market Square',
      timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
      status: 'active',
      type: 'Safety'
    },
    {
      id: 'ALT-004',
      severity: 'high',
      title: 'Patrol Unit Needed',
      description: 'Increased patrol recommended in this zone',
      location: 'Residential Zone A',
      timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
      status: 'active',
      type: 'Patrol'
    },
    {
      id: 'ALT-005',
      severity: 'low',
      title: 'Minor Incident Report',
      description: 'Minor incident logged in system',
      location: 'Commercial Area',
      timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
      status: 'resolved',
      type: 'General'
    }
  ];

  const filteredAlerts = alerts.filter(alert => {
    const severityMatch = filterSeverity === 'all' || alert.severity === filterSeverity;
    const statusMatch = filterStatus === 'all' || alert.status === filterStatus;
    return severityMatch && statusMatch;
  });

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      critical: 'bg-red-100 text-red-800 border-red-300',
      high: 'bg-orange-100 text-orange-800 border-orange-300',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      low: 'bg-blue-100 text-blue-800 border-blue-300'
    };
    return colors[severity] || colors.low;
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="h-5 w-5" />;
      case 'high':
        return <AlertTriangle className="h-5 w-5" />;
      default:
        return <CheckCircle className="h-5 w-5" />;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const activeAlerts = alerts.filter(a => a.status === 'active').length;
  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Header />

      <main className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <AlertCircle className="h-10 w-10 text-red-600" />
              Security Alerts
            </h1>
            <p className="text-gray-600">Monitor and manage all system alerts and incidents</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Active Alerts</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{activeAlerts}</p>
                </div>
                <AlertCircle className="h-12 w-12 text-red-600 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Critical Issues</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{criticalAlerts}</p>
                </div>
                <AlertTriangle className="h-12 w-12 text-orange-600 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Resolved</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{alerts.filter(a => a.status === 'resolved').length}</p>
                </div>
                <CheckCircle className="h-12 w-12 text-blue-600 opacity-20" />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter by Severity
                </label>
                <select
                  value={filterSeverity}
                  onChange={(e) => setFilterSeverity(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter by Status
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
          </div>

          {/* Alerts List */}
          {loading ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
              <p className="text-gray-600 mt-4">Loading alerts...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
              <p className="font-medium">Error loading alerts: {error}</p>
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4 opacity-50" />
              <p className="text-gray-600 text-lg">No alerts found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`bg-white rounded-lg shadow-md p-6 border-l-4 hover:shadow-lg transition-shadow ${
                    alert.status === 'resolved' ? 'opacity-75' : ''
                  }`}
                  style={{
                    borderLeftColor: alert.severity === 'critical' ? '#dc2626' :
                                   alert.severity === 'high' ? '#ea580c' :
                                   alert.severity === 'medium' ? '#eab308' : '#2563eb'
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`mt-1 p-2 rounded-lg ${getSeverityColor(alert.severity)}`}>
                        {getSeverityIcon(alert.severity)}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold text-gray-900">{alert.title}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                            {alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                          </span>
                          {alert.status === 'resolved' && (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-300">
                              Resolved
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 mb-3">{alert.description}</p>

                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {alert.location}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {formatTime(alert.timestamp)}
                          </div>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-4 w-4" />
                            {alert.type}
                          </div>
                          <div className="text-xs text-gray-400">
                            ID: {alert.id}
                          </div>
                        </div>
                      </div>
                    </div>

                    {alert.status === 'active' && (
                      <button className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap">
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
