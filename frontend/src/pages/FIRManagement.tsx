import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import {
    Shield, AlertTriangle, FileText, MapPin,
    Siren, Clock, CheckCircle, Activity, Plus
} from 'lucide-react';
import { toast } from 'react-toastify';

// --- Types ---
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
}

interface FIRMetrics {
    total_today: number;
    last_hour: number;
    high_risk: number;
    most_affected_area: string;
}

interface StationStats {
    station: string;
    count: number;
    risk: "HIGH" | "MEDIUM" | "LOW";
}

export default function FIRManagement() {
    // State
    const [firs, setFirs] = useState<FIR[]>([]);
    const [metrics, setMetrics] = useState<FIRMetrics | null>(null);
    const [stations, setStations] = useState<StationStats[]>([]);
    const [loading, setLoading] = useState(true);

    // Form State
    const [formData, setFormData] = useState({
        crime_type: 'Theft',
        category: 'Crime',
        police_station: 'Andheri East',
        area: '',
        description: ''
    });

    // Fetch Data
    const fetchData = async () => {
        try {
            const [firRes, metricRes, stationRes] = await Promise.all([
                fetch('http://localhost:8000/api/fir/'),
                fetch('http://localhost:8000/api/fir/metrics'),
                fetch('http://localhost:8000/api/fir/stations')
            ]);

            if (firRes.ok) setFirs(await firRes.json());
            if (metricRes.ok) setMetrics(await metricRes.json());
            if (stationRes.ok) setStations(await stationRes.json());
        } catch (error) {
            console.error("Error fetching FIR data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // Simulate live polling every 30s
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    // Handle Form Submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.area) return toast.error("Area is required");

        try {
            const response = await fetch('http://localhost:8000/api/fir/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const newFir = await response.json();

                // Immediate UI Update (Optimistic + Backend Response)
                setFirs(prev => [newFir, ...prev]);
                toast.success(
                    <div>
                        <p className="font-bold">🚨 New FIR Registered</p>
                        <p className="text-sm">AI Risk Level: {newFir.severity}</p>
                    </div>
                );

                // Refresh stats to keep synced
                fetchData();

                // Reset form slightly but keep station for ease
                setFormData(prev => ({ ...prev, area: '', description: '' }));
            } else {
                toast.error("Failed to register FIR");
            }
        } catch (error) {
            console.error(error);
            toast.error("Server error");
        }
    };

    const getSeverityColor = (sev: string) => {
        switch (sev) {
            case 'CRITICAL': return 'bg-red-50 text-red-700 border-red-200 ring-red-500';
            case 'HIGH': return 'bg-orange-50 text-orange-700 border-orange-200 ring-orange-500';
            case 'MEDIUM': return 'bg-yellow-50 text-yellow-700 border-yellow-200 ring-yellow-500';
            case 'LOW': return 'bg-green-50 text-green-700 border-green-200 ring-green-500';
            default: return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50">
            <Header />

            <main className="pt-24 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight flex items-center">
                            <FileText className="mr-3 h-8 w-8 text-blue-600" />
                            FIR & Live Intelligence
                        </h1>
                        <p className="text-gray-500 mt-2 text-lg">
                            Real-time FIR ingestion turning raw reports into actionable AI alerts.
                        </p>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <MetricCard
                            label="Total FIRs Today"
                            value={metrics?.total_today || 0}
                            icon={FileText}
                            color="blue"
                        />
                        <MetricCard
                            label="Registered Last Hour"
                            value={metrics?.last_hour || 0}
                            icon={Clock}
                            color="purple"
                        />
                        <MetricCard
                            label="High Risk Alerts"
                            value={metrics?.high_risk || 0}
                            icon={AlertTriangle}
                            color="red"
                            animate={true}
                        />
                        <MetricCard
                            label="Most Affected Area"
                            value={metrics?.most_affected_area || "N/A"}
                            icon={MapPin}
                            color="orange"
                            isText={true}
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                        {/* Left Column: Register New FIR (4 cols) */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                                    <h3 className="font-bold text-gray-900 flex items-center">
                                        <Plus className="h-5 w-5 mr-2 text-blue-600" />
                                        Register New FIR
                                    </h3>
                                </div>
                                <div className="p-5">
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Crime Type</label>
                                            <select
                                                className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                                value={formData.crime_type}
                                                onChange={e => setFormData({ ...formData, crime_type: e.target.value })}
                                            >
                                                <option>Theft</option>
                                                <option>Burglary</option>
                                                <option>Assault</option>
                                                <option>Robbery</option>
                                                <option>Harassment</option>
                                                <option>Traffic Accident</option>
                                                <option>Drug Offense</option>
                                                <option>Murder</option>
                                                <option>Kidnapping</option>
                                                <option>Cybercrime</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                            <select
                                                className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                                value={formData.category}
                                                onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                                            >
                                                <option>Crime</option>
                                                <option>Accident</option>
                                                <option>Women Safety</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Police Station</label>
                                            <select
                                                className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                                value={formData.police_station}
                                                onChange={e => setFormData({ ...formData, police_station: e.target.value })}
                                            >
                                                <option>Andheri East</option>
                                                <option>Andheri West</option>
                                                <option>Bandra West</option>
                                                <option>Dadar</option>
                                                <option>Goregaon East</option>
                                                <option>Juhu Tara</option>
                                                <option>Kurla Central</option>
                                                <option>Colaba</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Incident Area / Landmark</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="e.g. Near Metro Station"
                                                className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                                value={formData.area}
                                                onChange={e => setFormData({ ...formData, area: e.target.value })}
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex justify-center items-center"
                                        >
                                            Process & Analyze
                                        </button>
                                    </form>
                                </div>
                            </div>

                            {/* Station Stats (Moved here to balance layout if needed, or keep in middle) */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="p-4 border-b border-gray-100 flex items-center text-gray-900 font-bold">
                                    <Shield className="h-5 w-5 mr-2 text-indigo-600" />
                                    Station Risk Levels
                                </div>
                                <div className="p-0">
                                    {stations.map((st, i) => (
                                        <div key={i} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                                            <div>
                                                <p className="font-semibold text-gray-800">{st.station}</p>
                                                <p className="text-xs text-gray-500">{st.count} Active FIRs</p>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${st.risk === 'HIGH' ? 'bg-red-100 text-red-700' :
                                                    st.risk === 'MEDIUM' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-green-100 text-green-700'
                                                }`}>
                                                {st.risk}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Feed (8 cols) */}
                        <div className="lg:col-span-8">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[800px]">
                                <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                    <h3 className="font-bold text-gray-900 flex items-center">
                                        <Activity className="h-5 w-5 mr-2 text-red-600" />
                                        Live Intelligence Feed
                                    </h3>
                                    <div className="flex items-center space-x-2">
                                        <span className="flex h-3 w-3 relative">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                        </span>
                                        <span className="text-xs font-medium text-green-600">Live Updates</span>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/30">
                                    {loading ? (
                                        <p className="text-center text-gray-500 py-10">Loading Intelligence...</p>
                                    ) : firs.map((fir) => (
                                        <div
                                            key={fir.fir_id}
                                            className="bg-white rounded-xl p-0 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group"
                                        >
                                            <div className="flex flex-col md:flex-row">
                                                {/* Severity Strip */}
                                                <div className={`w-full md:w-2 ${fir.severity === 'CRITICAL' ? 'bg-red-500' :
                                                        fir.severity === 'HIGH' ? 'bg-orange-500' :
                                                            fir.severity === 'MEDIUM' ? 'bg-yellow-400' : 'bg-green-500'
                                                    }`}
                                                />

                                                <div className="p-5 flex-1">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div>
                                                            <div className="flex items-center space-x-2 mb-1">
                                                                <h4 className="font-bold text-lg text-gray-900">{fir.crime_type}</h4>
                                                                <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded border border-gray-200">
                                                                    {fir.fir_id}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-600 flex items-center">
                                                                <MapPin className="h-3.5 w-3.5 mr-1" />
                                                                {fir.area}, {fir.police_station}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getSeverityColor(fir.severity)}`}>
                                                                {fir.severity} RISK
                                                            </span>
                                                            <p className="text-xs text-gray-400 mt-1">
                                                                {new Date(fir.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* AI Analysis Box */}
                                                    <div className="mt-4 bg-indigo-50/50 rounded-lg p-3 border border-indigo-100">
                                                        <div className="flex items-start">
                                                            <Siren className="h-4 w-4 text-indigo-600 mt-0.5 mr-2 flex-shrink-0" />
                                                            <div>
                                                                <p className="text-xs font-bold text-indigo-800 uppercase tracking-wide mb-0.5">
                                                                    AI Reasoning Engine ({fir.risk_score}% Confidence)
                                                                </p>
                                                                <p className="text-sm text-indigo-900 leading-snug">
                                                                    {fir.ai_reason}
                                                                </p>
                                                            </div>
                                                        </div>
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

// Mini Component for standardizing metrics
const MetricCard = ({ label, value, icon: Icon, color, animate, isText }: any) => (
    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between group hover:border-blue-300 transition-all">
        <div>
            <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
            <h3 className={`font-bold text-gray-900 ${isText ? 'text-xl' : 'text-3xl'}`}>
                {value}
            </h3>
        </div>
        <div className={`p-3 rounded-lg bg-${color}-50 text-${color}-600 ${animate ? 'animate-pulse' : ''}`}>
            <Icon className="h-6 w-6" />
        </div>
    </div>
);
