import React, { useState } from 'react';
import Header from '../components/Header';
import MapView from '../components/MapView';
import { Clock, TrendingUp, AlertTriangle, Calendar } from 'lucide-react';

export default function Prediction() {
  const [timeRange, setTimeRange] = useState(6);

  const predictions = [
    {
      id: 1,
      area: 'Central Business District',
      crimeType: 'Theft',
      probability: 85,
      timeWindow: '6:00 PM - 9:00 PM',
      confidence: 'High',
      factors: ['Historical pattern match', 'High foot traffic', 'Reduced lighting']
    },
    {
      id: 2,
      area: 'Residential Zone 7',
      crimeType: 'Burglary',
      probability: 72,
      timeWindow: '2:00 AM - 5:00 AM',
      confidence: 'Medium',
      factors: ['Weekend pattern', 'Low patrol frequency', 'Recent similar incidents']
    },
    {
      id: 3,
      area: 'Entertainment District',
      crimeType: 'Assault',
      probability: 68,
      timeWindow: '11:00 PM - 2:00 AM',
      confidence: 'Medium',
      factors: ['Nightlife activity', 'Alcohol-related incidents', 'Crowd density']
    }
  ];

  const timeRiskData = [
    { hour: '00:00', risk: 15 },
    { hour: '03:00', risk: 25 },
    { hour: '06:00', risk: 10 },
    { hour: '09:00', risk: 30 },
    { hour: '12:00', risk: 45 },
    { hour: '15:00', risk: 55 },
    { hour: '18:00', risk: 75 },
    { hour: '21:00', risk: 85 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Crime Prediction & Forecasting</h1>
            <p className="text-gray-600 mt-2">AI-powered predictions for proactive law enforcement</p>
          </div>

          {/* Time Range Selector */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Prediction Timeline</h2>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-gray-600" />
                <span className="text-sm text-gray-600">Next {timeRange} hours</span>
              </div>
            </div>
            
            <div className="flex space-x-2">
              {[6, 12, 24].map((hours) => (
                <button
                  key={hours}
                  onClick={() => setTimeRange(hours)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    timeRange === hours
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {hours}h
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Prediction Map */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Predicted Crime Hotspots</h2>
                <MapView mode="prediction" height="h-96" />
              </div>

              {/* Time-based Risk Chart */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Risk Level by Time of Day</h2>
                <div className="h-64 flex items-end space-x-2">
                  {timeRiskData.map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full bg-gradient-to-t from-red-500 to-orange-400 rounded-t-sm"
                        style={{ height: `${(data.risk / 100) * 200}px` }}
                      ></div>
                      <span className="text-xs text-gray-600 mt-2">{data.hour}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Predictions List */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">High-Risk Predictions</h2>
                <div className="space-y-4">
                  {predictions.map((prediction) => (
                    <div key={prediction.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{prediction.area}</h3>
                          <p className="text-sm text-gray-600">{prediction.crimeType}</p>
                        </div>
                        <div className="text-right">
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                            prediction.probability >= 80 
                              ? 'bg-red-100 text-red-800'
                              : prediction.probability >= 60
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {prediction.probability}%
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          <span>{prediction.timeWindow}</span>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs font-medium text-gray-700 mb-1">Contributing Factors:</p>
                          <ul className="space-y-1">
                            {prediction.factors.map((factor, index) => (
                              <li key={index} className="text-xs text-gray-600 flex items-start">
                                <span className="w-1 h-1 bg-gray-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                                {factor}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Uncertainty Indicators */}
              <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Confidence</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Overall Accuracy</span>
                    <span className="text-sm font-medium text-green-600">87%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Data Freshness</span>
                    <span className="text-sm font-medium text-blue-600">2 hours ago</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Weather Impact</span>
                    <span className="text-sm font-medium text-yellow-600">Moderate</span>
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