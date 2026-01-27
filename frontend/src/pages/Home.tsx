import React from 'react';
import Header from '../components/Header';
import MapView from '../components/MapView';
import StatCard from '../components/StatCard';
import AIInsightCard from '../components/AIInsightCard';
import { Shield, AlertTriangle, TrendingUp, MapPin, Clock, Users } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Command Center Overview</h1>
            <p className="text-gray-600 mt-2">Real-time operational awareness and AI-driven insights</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="City-wide Risk Index"
              value="7.2/10"
              icon={Shield}
              trend="up"
              trendValue="0.3 from yesterday"
              color="red"
            />
            <StatCard
              title="Active Hotspots"
              value="23"
              icon={MapPin}
              trend="down"
              trendValue="2 fewer than yesterday"
              color="yellow"
            />
            <StatCard
              title="High-Risk Zones (24h)"
              value="8"
              icon={TrendingUp}
              trend="up"
              trendValue="3 new predictions"
              color="purple"
            />
            <StatCard
              title="Active Alerts"
              value="5"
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
                  <h2 className="text-xl font-semibold text-gray-900">Live Crime Intelligence Map</h2>
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm">Live</button>
                    <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md text-sm">Prediction</button>
                    <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md text-sm">Deployment</button>
                  </div>
                </div>
                <MapView mode="live" height="h-96" />
              </div>
            </div>

            {/* AI Insights */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">AI Insights</h2>
                <div className="space-y-4">
                  <AIInsightCard
                    title="Downtown Crime Surge"
                    insight="High probability of theft incidents in downtown area between 6-9 PM today"
                    confidence={87}
                    factors={[
                      "3x increase in theft reports last week",
                      "Friday evening peak activity",
                      "Reduced patrol presence detected"
                    ]}
                    action="Deploy 2 additional patrol units to downtown sector"
                  />
                  
                  <AIInsightCard
                    title="Traffic Accident Risk"
                    insight="Elevated accident risk at Highway Junction 12 during morning rush"
                    confidence={73}
                    factors={[
                      "Weather conditions: light rain",
                      "Historical accident pattern match",
                      "Heavy traffic volume predicted"
                    ]}
                    action="Position traffic control unit at junction by 7 AM"
                  />
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full text-left p-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <div>
                        <p className="font-medium text-red-900">View Critical Alerts</p>
                        <p className="text-sm text-red-600">2 require immediate attention</p>
                      </div>
                    </div>
                  </button>
                  
                  <button className="w-full text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-900">Deploy Patrols</p>
                        <p className="text-sm text-blue-600">8 zones need coverage</p>
                      </div>
                    </div>
                  </button>
                  
                  <button className="w-full text-left p-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="font-medium text-purple-900">View Predictions</p>
                        <p className="text-sm text-purple-600">Next 24h forecast ready</p>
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