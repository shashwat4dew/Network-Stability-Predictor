import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { fetchPrediction, fetchHistory } from '../api';
import StatusCard from '../components/StatusCard';
import MetricCard from '../components/MetricCard';
import WeatherCard from '../components/WeatherCard';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export default function LocationDetails() {
  const { locationId } = useParams();
  const [prediction, setPrediction] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [locationId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [predData, histData] = await Promise.all([
        fetchPrediction(locationId),
        fetchHistory(locationId)
      ]);
      setPrediction(predData);
      setHistory(histData.data || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !prediction) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading location data...</p>
        </div>
      </div>
    );
  }

  if (!prediction) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-600 text-lg">Location not found</p>
          </div>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const chartData = history.map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString(),
    latency: item.latency,
    jitter: item.jitter,
    packet_loss: item.packet_loss,
    download: item.download,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <a href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors mb-2">
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </a>
          <h1 className="text-4xl font-bold text-gray-800 mt-2 mb-1">
            Location: {locationId}
          </h1>
          {prediction.timestamp && (
            <p className="text-sm text-gray-500">
              Last updated: {new Date(prediction.timestamp).toLocaleString()}
            </p>
          )}
        </div>

        {prediction.alert && (
          <div className={`${prediction.severity === 'high' ? 'bg-red-600' : prediction.severity === 'medium' ? 'bg-orange-600' : 'bg-yellow-600'} text-white px-6 py-4 rounded-xl mb-6 animate-pulse shadow-lg`}>
            <div className="flex items-center">
              <span className="text-3xl mr-3">⚠️</span>
              <div>
                <h2 className="text-xl font-bold">ALERT: Network Instability Detected</h2>
                <p className="text-sm mt-1">Severity: {prediction.severity ? prediction.severity.toUpperCase() : 'UNKNOWN'} - Please check network conditions</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-1">
            <StatusCard status={prediction.status} alert={prediction.alert} severity={prediction.severity} />
          </div>
          <div className="lg:col-span-2">
            <WeatherCard weather={prediction.weather} />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <MetricCard
            title="Latency"
            value={prediction.metrics?.latency}
            unit="ms"
            color={prediction.metrics?.latency > 150 ? 'red' : 'green'}
          />
          <MetricCard
            title="Jitter"
            value={prediction.metrics?.jitter}
            unit="ms"
            color={prediction.metrics?.jitter > 20 ? 'yellow' : 'blue'}
          />
          <MetricCard
            title="Packet Loss"
            value={prediction.metrics?.packet_loss}
            unit="%"
            color={prediction.metrics?.packet_loss > 2 ? 'red' : 'green'}
          />
          <MetricCard
            title="Download"
            value={prediction.metrics?.download}
            unit="Mbps"
            color={prediction.metrics?.download < 5 ? 'red' : 'green'}
          />
          <MetricCard
            title="Upload"
            value={prediction.metrics?.upload}
            unit="Mbps"
            color="blue"
          />
          <MetricCard
            title="Hops"
            value={prediction.metrics?.hops}
            unit=""
            color="blue"
          />
        </div>

        {chartData.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Network Metrics Over Time
            </h2>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="time" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Legend />
                <Line type="monotone" dataKey="latency" stroke="#8884d8" strokeWidth={2} name="Latency (ms)" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="jitter" stroke="#82ca9d" strokeWidth={2} name="Jitter (ms)" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="packet_loss" stroke="#ffc658" strokeWidth={2} name="Packet Loss (%)" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartData.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Download Speed Over Time
            </h2>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="time" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Legend />
                <Line type="monotone" dataKey="download" stroke="#10b981" strokeWidth={3} name="Download (Mbps)" dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

