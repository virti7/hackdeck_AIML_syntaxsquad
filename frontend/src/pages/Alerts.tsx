import React, { useState, useMemo } from 'react';
import Header from '../components/Header';
import {
  ShieldAlert,
  Activity,
  TrendingUp,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  ChevronDown,
  ChevronUp,
  Info,
  Zap,
  Plus,
  Building2,
  FileText,
  BadgeAlert
} from 'lucide-react';
import { toast } from 'react-toastify';

// --- DATA MODELS ---
interface FIR {
  fir_id: string;
  crime_type: string;
  category: "Crime" | "Accident" | "Women Safety";
  police_station: string;
  area: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  created_at: string;
  risk_score: number;
  ai_reason: string;
  model_used: string;
  features: string[];
}

// --- INITIAL DATA ---
const INITIAL_FIRS: FIR[] = [
  {
    fir_id: "FIR-2024-001",
    crime_type: "Commercial Burglary",
    category: "Crime",
    police_station: "Andheri PS",
    area: "Andheri East",
    severity: "CRITICAL",
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    risk_score: 92,
    ai_reason: "Spatial CNN detected a high-density cluster expanding towards commercial zones. High recurrence probability.",
    model_used: "Spatial CNN (VGG-16 backbone)",
    features: ["Location Density", "Pixel Intensity", "Expansion Vector"]
  },
  {
    fir_id: "FIR-2024-002",
    crime_type: "Reckless Driving Incident",
    category: "Accident",
    police_station: "Bandra PS",
    area: "Bandra West",
    severity: "HIGH",
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    risk_score: 78,
    ai_reason: "Surge in accident FIRs on Route 5; potential infrastructure hazard.",
    model_used: "K-Means Hotspot Analysis",
    features: ["Road Type", "Traffic Flow", "Historical Data"]
  },
  {
    fir_id: "FIR-2024-003",
    crime_type: "Public Harassment",
    category: "Women Safety",
    police_station: "Dadar PS",
    area: "Market Square",
    severity: "MEDIUM",
    created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    risk_score: 64,
    ai_reason: "Evening trend detected; keywords match harassment classification patterns.",
    model_used: "NLP (Text Analytics)",
    features: ["Keyword Weighting", "Time of Day", "Area Safety Index"]
  }
];

const POLICE_STATIONS = [
  { name: "Andheri PS", area: "Andheri East", baseCount: 14, risk: "HIGH" },
  { name: "Bandra PS", area: "Bandra West", baseCount: 8, risk: "MEDIUM" },
  { name: "Dadar PS", area: "Central Mumbai", baseCount: 3, risk: "LOW" },
  { name: "Colaba PS", area: "South Mumbai", baseCount: 5, risk: "MEDIUM" }
];

export default function Alerts() {
  const [firs, setFirs] = useState<FIR[]>(INITIAL_FIRS);
  const [expandedAlerts, setExpandedAlerts] = useState<Record<string, boolean>>({});
  const [isRegistering, setIsRegistering] = useState(false);

  // --- DERIVED METRICS ---
  const metrics = useMemo(() => {
    const lastHour = firs.filter(f => {
      const diff = Date.now() - new Date(f.created_at).getTime();
      return diff < 3600000;
    }).length;

    return {
      total: firs.length,
      lastHour,
      highRisk: firs.filter(f => f.severity === 'CRITICAL' || f.severity === 'HIGH').length,
      affectedArea: "Andheri East"
    };
  }, [firs]);

  const stationData = useMemo(() => {
    return POLICE_STATIONS.map(station => {
      const stationFirs = firs.filter(f => f.police_station === station.name).length;
      return {
        ...station,
        currentCount: station.baseCount + stationFirs - (INITIAL_FIRS.filter(f => f.police_station === station.name).length)
      };
    });
  }, [firs]);

  // --- ACTIONS ---
  const registerNewFIR = () => {
    setIsRegistering(true);

    // Simulate AI Processing Delay
    setTimeout(() => {
      const newFir: FIR = {
        fir_id: `FIR-2024-${Math.floor(Math.random() * 1000)}`,
        crime_type: "Suspicious Loitering",
        category: "Crime",
        police_station: "Andheri PS",
        area: "Andheri East",
        severity: "HIGH",
        created_at: new Date().toISOString(),
        risk_score: 85,
        ai_reason: "ConvLSTM (Convolutional LSTM) detected abnormal spatio-temporal clustering. Future risk predicted in Zone 4.",
        model_used: "ConvLSTM Forecasting",
        features: ["Anomalous Frequency", "Temporal Decay", "Grid-based RNN"]
      };

      setFirs(prev => [newFir, ...prev]);
      setIsRegistering(false);

      toast.error(
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-bold">
            <BadgeAlert className="h-4 w-4" />
            🚨 New FIR Registered
          </div>
          <div className="text-xs">Area: {newFir.area}</div>
          <div className="text-xs font-bold text-red-500 uppercase tracking-tighter">AI Risk Level: {newFir.severity}</div>
        </div>,
        {
          position: "top-right",
          autoClose: 5000,
          style: { background: '#fff', color: '#000', borderLeft: '4px solid #ef4444' }
        }
      );
    }, 1500);
  };

  const toggleExpand = (id: string) => {
    setExpandedAlerts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
      case 'HIGH': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="pt-24 pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Page Header */}
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-200">
                  <ShieldAlert className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  FIR Management Center
                </h1>
              </div>
              <p className="text-slate-500 font-medium max-w-2xl leading-relaxed">
                Converting raw FIR registrations into real-time AI-driven alerts and proactive policing signals.
              </p>
              <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 italic">
                “Every FIR entered into this system immediately becomes a data point for AI.”
              </div>
            </div>

            <button
              onClick={registerNewFIR}
              disabled={isRegistering}
              className="group flex items-center gap-2 bg-slate-900 text-white px-6 py-4 rounded-xl font-bold shadow-xl hover:bg-slate-800 transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:translate-y-0"
            >
              {isRegistering ? (
                <Activity className="h-5 w-5 animate-spin" />
              ) : (
                <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform" />
              )}
              {isRegistering ? "Processing FIR..." : "Register New FIR"}
            </button>
          </div>

          {/* TOP SECTION: Core Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <MetricCard label="Total FIRs Today" value={metrics.total} icon={<FileText className="h-5 w-5" />} color="blue" subtitle="+2 since morning" />
            <MetricCard label="FIRs (Last 1hr)" value={metrics.lastHour} icon={<Clock className="h-5 w-5" />} color="orange" subtitle="Slight surge detected" />
            <MetricCard label="High-Risk Signals" value={metrics.highRisk} icon={<AlertCircle className="h-5 w-5" />} color="red" subtitle="Requires immediate action" />
            <MetricCard label="Most Affected Area" value={metrics.affectedArea} icon={<MapPin className="h-5 w-5" />} color="slate" subtitle="Concentrated clusters" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* MIDDLE SECTION: Station-wise Risk Dashboard */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-blue-600" />
                    Station Risk Scoring
                  </h2>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded">Live</span>
                </div>
                <div className="p-4 space-y-3">
                  {stationData.map(station => (
                    <div key={station.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div>
                        <div className="text-sm font-bold text-slate-900">{station.name}</div>
                        <div className="text-[10px] font-medium text-slate-500 uppercase">{station.area}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-slate-900">{station.currentCount} FIRs</div>
                        <div className={`text-[10px] font-black uppercase flex items-center justify-end gap-1 ${station.risk === 'HIGH' ? 'text-red-500' :
                          station.risk === 'MEDIUM' ? 'text-orange-500' : 'text-emerald-500'
                          }`}>
                          <div className={`h-1.5 w-1.5 rounded-full ${station.risk === 'HIGH' ? 'bg-red-500' :
                            station.risk === 'MEDIUM' ? 'bg-orange-500' : 'bg-emerald-500'
                            }`}></div>
                          {station.risk}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 bg-slate-900 text-white text-[10px] font-bold text-center">
                  PROACTIVE POLICING SIGNALS ENABLED
                </div>
              </div>

              <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-100 relative overflow-hidden group">
                <TrendingUp className="absolute -right-4 -bottom-4 h-32 w-32 text-blue-500 opacity-20 group-hover:scale-110 transition-transform" />
                <h3 className="text-lg font-bold mb-2">AI Cluster Alert</h3>
                <p className="text-blue-100 text-xs font-medium leading-relaxed">
                  FIR frequency in Andheri East has exceeded the historical 3-sigma threshold. Proactive deployment recommended for Zone 4.
                </p>
              </div>
            </div>

            {/* BOTTOM SECTION: FIR → AI Alert Pipeline */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <BadgeAlert className="h-4 w-4 text-red-600" />
                  Live FIR-Driven Alerts
                </h2>
                <div className="flex gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Incoming Stream</span>
                </div>
              </div>

              <div className="space-y-4">
                {firs.map((fir) => (
                  <div
                    key={fir.fir_id}
                    className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${expandedAlerts[fir.fir_id] ? 'shadow-lg border-slate-300' : 'hover:shadow-md border-slate-200'
                      }`}
                  >
                    <div className="p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                      {/* ID and Severity */}
                      <div className="w-full sm:w-32 flex-shrink-0">
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2 ${getSeverityColor(fir.severity)}`}>
                          {fir.severity}
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(fir.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <h3 className="text-lg font-bold text-slate-900">
                            {fir.crime_type}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold">
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <Building2 className="h-4 w-4 text-slate-400" />
                            {fir.police_station}
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <MapPin className="h-4 w-4 text-slate-400" />
                            {fir.area}
                          </div>
                          <div className="text-slate-400 px-2 py-0.5 bg-slate-50 rounded border border-slate-100">
                            ID: {fir.fir_id}
                          </div>
                        </div>
                      </div>

                      {/* AI Logic Trigger */}
                      <button
                        onClick={() => toggleExpand(fir.fir_id)}
                        className={`h-12 w-12 flex items-center justify-center rounded-2xl transition-all shadow-sm ${expandedAlerts[fir.fir_id]
                          ? 'bg-blue-600 text-white shadow-blue-200'
                          : 'bg-slate-50 text-slate-400 hover:bg-slate-200 hover:text-slate-600'
                          }`}
                      >
                        {expandedAlerts[fir.fir_id] ? <ChevronUp className="h-6 w-6" /> : <Zap className="h-6 w-6 group-hover:scale-110" />}
                      </button>
                    </div>

                    {/* AI Reasoning (Expanded) */}
                    {expandedAlerts[fir.fir_id] && (
                      <div className="bg-[#fcfdfe] border-t border-slate-100 p-6 animate-in slide-in-from-top-4 duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Zap className="h-4 w-4 text-blue-600" />
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Trigger Reasoning</span>
                              </div>
                              <p className="text-sm text-slate-700 font-medium leading-relaxed bg-white p-4 rounded-xl border border-slate-100 shadow-sm italic">
                                "{fir.ai_reason}"
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-600 rounded-full" style={{ width: `${fir.risk_score}%` }}></div>
                              </div>
                              <span className="text-xs font-black text-blue-700">{fir.risk_score}% RISK</span>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Analytical Components</span>
                              <div className="flex flex-wrap gap-2">
                                <div className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[10px] font-black uppercase">
                                  Model: {fir.model_used}
                                </div>
                                {fir.features.map(f => (
                                  <div key={f} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-bold">
                                    • {f}
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="p-3 bg-slate-900 rounded-xl">
                              <div className="flex items-center gap-2 text-[10px] font-bold text-white mb-1">
                                <Info className="h-3 w-3 text-blue-400" />
                                PROACTIVE ACTION RECOMMENDED
                              </div>
                              <p className="text-[10px] text-slate-400 leading-tight">
                                This FIR has been flagged for pattern match. Automatic patrol re-routing initialized.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function MetricCard({ label, value, icon, color, subtitle }: { label: string, value: string | number, icon: React.ReactNode, color: string, subtitle: string }) {
  const colorMap: Record<string, string> = {
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    red: 'text-red-600 bg-red-50 border-red-100',
    orange: 'text-orange-600 bg-orange-50 border-orange-100',
    slate: 'text-slate-600 bg-slate-50 border-slate-100'
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2.5 rounded-xl border ${colorMap[color]}`}>
          {icon}
        </div>
        <div className="h-1.5 w-1.5 rounded-full bg-slate-300"></div>
      </div>
      <div className="space-y-1">
        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</div>
        <div className="text-3xl font-black text-slate-900">{value}</div>
        <div className="text-[10px] font-bold text-slate-500 italic">{subtitle}</div>
      </div>
    </div>
  );
}