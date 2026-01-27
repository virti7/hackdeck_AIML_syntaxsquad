import React, { useState } from 'react';
import Header from '../components/Header';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Calendar, TrendingUp, Download, Filter } from 'lucide-react';

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('30d');

  const crimeTypeData = [
    { name: 'Theft', count: 145, percentage: 35 },
    { name: 'Assault', count: 89, percentage: 22 },
    { name: 'Burglary', count: 67, percentage: 16 },
    { name: 'Vandalism', count: 45, percentage: 11 },
    { name: 'Drug Offenses', count: 34, percentage: 8 },
    { name: 'Other', count: 32, percentage: 8 }
  ];

  const timeOfDayData = [
    { hour: '00:00', crimes: 12, accidents: 8 },
    { hour: '03:00', crimes: 8, accidents: 15 },
    { hour: '06:00', crimes: 15, accidents: 25 },
    { hour: '09:00', crimes: 25, accidents: 18 },
    { hour: '12:00', crimes: 35, accidents: 22 },
    { hour: '15:00', crimes: 42, accidents: 28 },
    { hour: '18:00', crimes: 58, accidents: 35 },
    { hour: '21:00', crimes: 45, accidents: 20 }
  ];

  const dayOfWeekData = [
    { day: 'Mon', crimes: 45, accidents: 23 },
    { day: 'Tue', crimes: 38, accidents: 28 },
    { day: 'Wed', crimes: 42, accidents: 25 },
    { day: 'Thu', crimes: 48, accidents: 30 },
    { day: 'Fri', crimes: 65, accidents: 35 },
    { day: 'Sat', crimes: 78, accidents: 42 },
    { day: 'Sun', crimes: 52, accidents: 28 }
  ];

  const areaComparisonData = [
    { area: 'Downtown', crimes: 89, change: '+12%' },
    { area: 'University', crimes: 67, change: '-8%' },
    { area: 'Residential', crimes: 45, change: '+3%' },
    { area: 'Industrial', crimes: 34, change: '-15%' },
    { area: 'Commercial', crimes: 78, change: '+7%' }
  ];

  const trendData = [
    { month: 'Jan', crimes: 234, accidents: 145 },
    { month: 'Feb', crimes: 198, accidents: 132 },
    { month: 'Mar', crimes: 267, accidents: 156 },
    { month: 'Apr', crimes: 245, accidents: 143 },
    { month: 'May', crimes: 289, accidents: 167 },
    { month: 'Jun', crimes: 312, accidents: 178 }
  ];

  const COLORS = ['#3B82F6', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6', '#6B7280'];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Analytics & Reporting</h1>
                <p className="text-gray-600 mt-2">Strategic analysis and trend insights</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-gray-600" />
                  <select 
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                    <option value="1y">Last year</option>
                  </select>
                </div>
                <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <Download className="h-4 w-4" />
                  <span>Export Report</span>
                </button>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">412</p>
                  <p className="text-sm text-gray-600">Total Incidents</p>
                  <p className="text-xs text-green-600">↓ 8% from last month</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-red-50 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">145</p>
                  <p className="text-sm text-gray-600">Traffic Accidents</p>
                  <p className="text-xs text-red-600">↑ 3% from last month</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">87%</p>
                  <p className="text-sm text-gray-600">Response Rate</p>
                  <p className="text-xs text-green-600">↑ 5% from last month</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">23</p>
                  <p className="text-sm text-gray-600">Active Hotspots</p>
                  <p className="text-xs text-yellow-600">→ No change</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Crime Types Distribution */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Crime Types Distribution</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={crimeTypeData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                      label={({ name, percentage }) => `${name} ${percentage}%`}
                    >
                      {crimeTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Trends */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Monthly Trends</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="crimes" stroke="#3B82F6" strokeWidth={2} name="Crimes" />
                    <Line type="monotone" dataKey="accidents" stroke="#EF4444" strokeWidth={2} name="Accidents" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Time of Day Analysis */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Time of Day Analysis</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeOfDayData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="crimes" fill="#3B82F6" name="Crimes" />
                    <Bar dataKey="accidents" fill="#EF4444" name="Accidents" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Day of Week Patterns */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Day of Week Patterns</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dayOfWeekData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="crimes" fill="#3B82F6" name="Crimes" />
                    <Bar dataKey="accidents" fill="#EF4444" name="Accidents" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Area Comparison Table */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Area-wise Crime Comparison</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Area</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Total Crimes</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Change</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Risk Level</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {areaComparisonData.map((area, index) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-3 px-4 font-medium text-gray-900">{area.area}</td>
                      <td className="py-3 px-4 text-gray-600">{area.crimes}</td>
                      <td className="py-3 px-4">
                        <span className={`text-sm font-medium ${
                          area.change.startsWith('+') ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {area.change}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          area.crimes > 70 ? 'bg-red-100 text-red-800' :
                          area.crimes > 50 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {area.crimes > 70 ? 'High' : area.crimes > 50 ? 'Medium' : 'Low'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}