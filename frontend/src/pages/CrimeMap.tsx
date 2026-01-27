import React, { useState } from 'react';
import Header from '../components/Header';
import MapView from '../components/MapView';
import { Filter, Search, MapPin, AlertCircle } from 'lucide-react';

export default function CrimeMap() {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const crimeTypes = [
    { id: 'all', label: 'All Crimes', count: 156 },
    { id: 'theft', label: 'Theft', count: 45 },
    { id: 'assault', label: 'Assault', count: 23 },
    { id: 'burglary', label: 'Burglary', count: 18 },
    { id: 'vandalism', label: 'Vandalism', count: 12 },
    { id: 'drug', label: 'Drug Offenses', count: 8 }
  ];

  const hotspots = [
    {
      id: 1,
      area: 'Downtown Commercial District',
      riskLevel: 'High',
      dominantCrime: 'Theft',
      incidents: 23,
      explanation: 'High foot traffic and multiple retail establishments create opportunities for theft. Pattern shows peak activity during evening hours.'
    },
    {
      id: 2,
      area: 'Riverside Park Area',
      riskLevel: 'Medium',
      dominantCrime: 'Vandalism',
      incidents: 12,
      explanation: 'Isolated location with limited surveillance. Incidents typically occur during late night hours on weekends.'
    },
    {
      id: 3,
      area: 'University District',
      riskLevel: 'Medium',
      dominantCrime: 'Assault',
      incidents: 15,
      explanation: 'High concentration of young adults and nightlife establishments. Most incidents related to alcohol consumption.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Crime Mapping & Hotspot Analysis</h1>
            <p className="text-gray-600 mt-2">FIR-based crime concentration and risk assessment</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Filter className="h-5 w-5 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                </div>
                
                <div className="space-y-3">
                  {crimeTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSelectedFilter(type.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        selectedFilter === type.id
                          ? 'bg-blue-50 border-blue-200 text-blue-900'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{type.label}</span>
                        <span className="text-sm bg-gray-200 px-2 py-1 rounded-full">{type.count}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Location</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Enter area or address..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Map */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Crime Heatmap</h2>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span>Showing {crimeTypes.find(t => t.id === selectedFilter)?.label} incidents</span>
                  </div>
                </div>
                <MapView mode="live" height="h-96" />
              </div>

              {/* Hotspots List */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Crime Hotspots Analysis</h2>
                <div className="space-y-4">
                  {hotspots.map((hotspot) => (
                    <div key={hotspot.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{hotspot.area}</h3>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              hotspot.riskLevel === 'High' 
                                ? 'bg-red-100 text-red-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {hotspot.riskLevel} Risk
                            </span>
                            <span className="text-sm text-gray-600">
                              Dominant: {hotspot.dominantCrime}
                            </span>
                            <span className="text-sm text-gray-600">
                              {hotspot.incidents} incidents
                            </span>
                          </div>
                        </div>
                        <button className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm">
                          <AlertCircle className="h-4 w-4" />
                          <span>View Details</span>
                        </button>
                      </div>
                      
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-start space-x-2">
                          <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-blue-900">AI Analysis</p>
                            <p className="text-sm text-blue-700 mt-1">{hotspot.explanation}</p>
                          </div>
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