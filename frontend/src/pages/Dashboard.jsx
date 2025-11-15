import { useState, useEffect } from 'react';
import { fetchLocations } from '../api';
import LocationCard from '../components/LocationCard';

export default function Dashboard() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadLocations();
    // Refresh every 30 seconds
    const interval = setInterval(loadLocations, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadLocations = async () => {
    try {
      setLoading(true);
      const data = await fetchLocations();
      setLocations(data);
      setError(null);
    } catch (err) {
      setError('Failed to load locations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const stats = {
    total: locations.length,
    stable: locations.filter(loc => loc.status === 'stable').length,
    unstable: locations.filter(loc => loc.status === 'unstable').length,
    highSeverity: locations.filter(loc => loc.severity === 'high').length,
    mediumSeverity: locations.filter(loc => loc.severity === 'medium').length,
    lowSeverity: locations.filter(loc => loc.severity === 'low').length,
    alerts: locations.filter(loc => loc.alert).length
  };

  if (loading && locations.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-800 mb-6">Network Stability Dashboard</h1>
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 font-medium">Loading locations...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center">
              <svg className="w-10 h-10 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Network Stability Dashboard
            </h1>
            <p className="text-gray-600 text-sm mt-1">Monitor and analyze network performance across all locations</p>
          </div>
          <button
            onClick={loadLocations}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {/* Statistics Cards */}
        {locations.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-blue-500">
              <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Total</p>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-green-500">
              <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Stable</p>
              <p className="text-2xl font-bold text-green-600">{stats.stable}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-red-500">
              <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Unstable</p>
              <p className="text-2xl font-bold text-red-600">{stats.unstable}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-red-600">
              <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">High</p>
              <p className="text-2xl font-bold text-red-700">{stats.highSeverity}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-orange-500">
              <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Medium</p>
              <p className="text-2xl font-bold text-orange-600">{stats.mediumSeverity}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-yellow-500">
              <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Low</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.lowSeverity}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-red-600">
              <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Alerts</p>
              <p className="text-2xl font-bold text-red-700">{stats.alerts}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border-2 border-red-400 text-red-800 px-6 py-4 rounded-xl mb-6 shadow-md">
            <div className="flex items-center">
              <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-semibold">{error}</span>
            </div>
          </div>
        )}

        {locations.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border-2 border-gray-200">
            <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-600 text-lg font-medium">No locations found. Start collecting data!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {locations.map((location) => (
              <LocationCard key={location.location_id} location={location} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

