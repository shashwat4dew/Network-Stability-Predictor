import { Link } from 'react-router-dom';

export default function LocationCard({ location }) {
  const isStable = location.status === 'stable';
  const severity = location.severity || 'low';
  
  // Severity configuration
  const severityConfig = {
    low: {
      label: 'Low',
      badgeColor: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      dotColor: 'bg-yellow-500',
      borderColor: 'border-yellow-500'
    },
    medium: {
      label: 'Medium',
      badgeColor: 'bg-orange-100 text-orange-800 border-orange-300',
      dotColor: 'bg-orange-500',
      borderColor: 'border-orange-500'
    },
    high: {
      label: 'High',
      badgeColor: 'bg-red-100 text-red-800 border-red-300',
      dotColor: 'bg-red-500',
      borderColor: 'border-red-500'
    }
  };
  
  const severityInfo = severityConfig[severity] || severityConfig.low;
  
  // Determine border color based on status and severity
  let borderColor;
  if (isStable) {
    borderColor = 'border-green-500';
  } else {
    borderColor = severityInfo.borderColor;
  }
  
  // Status indicator color
  const statusDotColor = isStable ? 'bg-green-500' : severityInfo.dotColor;
  
  return (
    <Link to={`/location/${location.location_id}`}>
      <div className={`bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all duration-300 border-l-4 ${borderColor} transform hover:-translate-y-1`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-800">
            {location.location_id}
          </h3>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${statusDotColor} ${!isStable ? 'animate-pulse' : ''}`}></div>
            {severity && (
              <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${severityInfo.badgeColor}`}>
                {severityInfo.label}
              </span>
            )}
          </div>
        </div>
        
        <div className="space-y-3 text-sm mb-4">
          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600 font-medium">Status:</span>
            <span className={`font-bold ${isStable ? 'text-green-600' : 'text-red-600'}`}>
              {location.status.toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600">Latency:</span>
            <span className="font-semibold text-gray-800">
              {location.metrics?.latency?.toFixed(2) || 'N/A'} ms
            </span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <span className="text-gray-600">Packet Loss:</span>
            <span className={`font-semibold ${location.metrics?.packet_loss > 2 ? 'text-red-600' : 'text-gray-800'}`}>
              {location.metrics?.packet_loss?.toFixed(2) || 'N/A'}%
            </span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-gray-600">Download:</span>
            <span className={`font-semibold ${location.metrics?.download < 5 ? 'text-orange-600' : 'text-gray-800'}`}>
              {location.metrics?.download?.toFixed(2) || 'N/A'} Mbps
            </span>
          </div>
        </div>
        
        {location.alert && (
          <div className={`mt-4 ${severity === 'high' ? 'bg-red-100 border-red-400 text-red-800' : severity === 'medium' ? 'bg-orange-100 border-orange-400 text-orange-800' : 'bg-yellow-100 border-yellow-400 text-yellow-800'} border-2 px-3 py-2 rounded-lg text-sm font-semibold animate-pulse`}>
            <div className="flex items-center">
              <span className="mr-2">⚠️</span>
              <span>Network instability detected</span>
            </div>
          </div>
        )}
        
        <div className="mt-4 pt-3 border-t border-gray-200 text-xs text-gray-500">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Updated: {location.timestamp ? new Date(location.timestamp).toLocaleString() : 'Never'}
          </div>
        </div>
      </div>
    </Link>
  );
}

