// Analytics.tsx - Premium Upgrade
import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend
} from 'recharts';
import { Calendar, TrendingUp, Download, Filter, FileText, AlertTriangle, Users, Map } from 'lucide-react';

// --- Types ---
interface DashboardData {
  metrics: {
    total_incidents: number;
    traffic_accidents: number;
    response_rate: string;
    active_hotspots: number;
  };
  distribution: { name: string; value: number }[];
  trends: { name: string; incidents: number }[];
  time_of_day: { hour: string; crimes: number; accidents: number }[];
  city_stats: { city: string; crimes: number; accidents: number; fullMark: number }[];
}

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('30d');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#3B82F6', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6', '#6B7280'];

  // Fetch Real Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/analytics/dashboard');
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (e) {
        console.error("Failed to fetch analytics", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Custom Chart Components for safety
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-100 shadow-lg rounded-lg z-50">
          <p className="font-semibold text-gray-800 text-sm mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-xs">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-gray-600 capitalize">{entry.name}:</span>
              <span className="font-bold text-gray-900">{entry.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Use fetched data or fallback
  const metrics = data?.metrics || { total_incidents: 0, traffic_accidents: 0, response_rate: '0%', active_hotspots: 0 };
  const distData = data?.distribution || [];
  const trendData = data?.trends || [];
  const timeData = data?.time_of_day || [];
  const cityData = data?.city_stats || [];

  return (
    <div className="min-h-screen bg-gray-50/50">
      <Header />

      <main className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header Section */}
          <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Analytics & Reporting</h1>
              <p className="text-gray-500 mt-2 text-lg">Detailed analysis of {metrics.total_incidents + metrics.traffic_accidents} verified incidents</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative group">
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="appearance-none pl-10 pr-8 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 
                             focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all cursor-pointer hover:border-gray-300"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                  <option value="1y">Last year</option>
                </select>
                <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 pointer-events-none" />
              </div>

              <button className="flex items-center px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/20 transition-all font-medium text-sm">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[
              { label: 'Total Incidents', value: metrics.total_incidents, change: '12%', trend: 'up', color: 'blue', icon: FileText },
              { label: 'Traffic Accidents', value: metrics.traffic_accidents, change: '8%', trend: 'up', color: 'red', icon: AlertTriangle },
              { label: 'Avg Response', value: '14m', change: '5%', trend: 'down', color: 'green', icon: Users },
              { label: 'High Risk Zones', value: metrics.active_hotspots, change: '2', trend: 'up', color: 'purple', icon: Map },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-lg bg-${stat.color}-50 text-${stat.color}-600 group-hover:scale-110 transition-transform`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${stat.trend === 'up' && stat.color !== 'green' ? 'bg-red-50 text-red-600' :
                    stat.trend === 'down' && stat.color === 'blue' ? 'bg-green-50 text-green-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                    {stat.trend === 'up' ? '↑' : stat.trend === 'down' ? '↓' : '→'} {stat.change}
                  </span>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* NEW: City-wise Risk Radar & Crime Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
            {/* Chart 1: City Risk Radar (New) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-gray-900">City Risk Profile</h2>
              </div>
              <p className="text-sm text-gray-500 mb-6">Comparative analysis of Crimes vs Accidents across major cities</p>

              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={cityData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="city" tick={{ fill: '#6b7280', fontSize: 11, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                    <Radar name="Crimes" dataKey="crimes" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                    <Radar name="Accidents" dataKey="accidents" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                    <Legend iconType="circle" />
                    <Tooltip content={<CustomTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Distribution (Updated to Donut) */}
            <div className="lg:col-span-7 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">Incident Distribution</h2>
              </div>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="h-[300px] w-full md:w-1/2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={distData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {distData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Custom Legend Grid */}
                <div className="w-full md:w-1/2 grid grid-cols-2 gap-4">
                  {distData.map((entry, index) => (
                    <div key={index} className="flex items-center p-3 rounded-lg bg-gray-50 border border-gray-100">
                      <span className="w-3 h-3 rounded-full mr-3 shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{entry.value.toLocaleString()}</p>
                        <p className="text-xs text-gray-500 font-medium truncate max-w-[100px]">{entry.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Chart 3: Trends (Area Chart for better visual) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">Incident Volume Trends</h2>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorIncidents" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="incidents" stroke="#3B82F6" fillOpacity={1} fill="url(#colorIncidents)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Time of Day (Stacked Bar) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">Peak Incident Hours</h2>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeData} barGap={0}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="crimes" stackId="a" fill="#3B82F6" radius={[0, 0, 4, 4]} />
                    <Bar dataKey="accidents" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
                    <Legend />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}