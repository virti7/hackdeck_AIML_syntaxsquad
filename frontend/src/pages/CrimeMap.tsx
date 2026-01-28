import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import MapView from '../components/MapView';
import { Filter, Search, MapPin, AlertCircle } from 'lucide-react';

export default function CrimeMap() {
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const [cities, setCities] = useState<string[]>([]);
  const [crimeTypes, setCrimeTypes] = useState<{ id: string, label: string, count: number }[]>([]);
  const [hotspots, setHotspots] = useState<{ id: number, area: string, riskLevel: string, dominantCrime: string, incidents: number, explanation: string }[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch Cities on mount
  useEffect(() => {
    fetch('http://localhost:8000/api/cities')
      .then(res => res.json())
      .then(data => {
        // Fix: Backend returns { cities: [...] }, so we must access .cities
        if (data && Array.isArray(data.cities)) {
          setCities(['All Cities', ...data.cities]);
        } else if (Array.isArray(data)) {
          // Fallback in case backend changes to return array directly
          setCities(['All Cities', ...data]);
        }
      })
      .catch(err => console.error("Failed to fetch cities", err));
  }, []);

  // Fetch Stats and Hotspots when City changes
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const cityParam = selectedCity === 'All Cities' ? '' : `?city=${encodeURIComponent(selectedCity)}`;

        const statsRes = await fetch(`http://localhost:8000/api/crime-stats${cityParam}`);
        const hotspotsRes = await fetch(`http://localhost:8000/api/hotspots${cityParam}`);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setCrimeTypes(statsData);
        }

        if (hotspotsRes.ok) {
          const hotspotsData = await hotspotsRes.json();
          setHotspots(hotspotsData);
        }
      } catch (error) {
        console.error("Failed to fetch crime data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCity]);

  // Construct iframe URL
  const getMapUrl = () => {
    let url = "http://localhost:8000/api/crime-map?";
    if (selectedCity && selectedCity !== 'All Cities') url += `city=${encodeURIComponent(selectedCity)}&`;
    if (selectedFilter && selectedFilter !== 'all') url += `type=${encodeURIComponent(selectedFilter)}`;
    return url;
  };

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
              {/* City Selection */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Select City</h3>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Filter className="h-5 w-5 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Crime Filters</h3>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {loading ? (
                    <p className="text-gray-500 text-sm">Loading filters...</p>
                  ) : (
                    crimeTypes.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setSelectedFilter(type.id)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors ${selectedFilter === type.id
                          ? 'bg-blue-50 border-blue-200 text-blue-900'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                          }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{type.label}</span>
                          <span className="text-sm bg-gray-200 px-2 py-1 rounded-full">{type.count}</span>
                        </div>
                      </button>
                    ))
                  )}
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
                    <span>Showing {crimeTypes.find(t => t.id === selectedFilter)?.label || 'All'} incidents in {selectedCity}</span>
                  </div>
                </div>
                {/* Passing a key forces re-render if mode changes, ensuring iframe updates */}
                <div className="h-96 w-full relative overflow-hidden rounded-lg bg-slate-100">
                  <iframe
                    key={`${selectedCity}-${selectedFilter}`}
                    src={getMapUrl()}
                    className="w-full h-full border-0"
                    title="Real-time Crime Map"
                  />
                </div>
              </div>

              {/* Hotspots List */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Crime Hotspots Analysis</h2>
                <div className="space-y-4">
                  {loading && <p>Loading hotspots...</p>}
                  {!loading && hotspots.length === 0 && <p className="text-gray-500">No hotspots found.</p>}
                  {hotspots.map((hotspot) => (
                    <div key={hotspot.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{hotspot.area}</h3>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${hotspot.riskLevel === 'High'
                              ? 'bg-red-100 text-red-800'
                              : hotspot.riskLevel === 'Medium'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-green-100 text-green-800'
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