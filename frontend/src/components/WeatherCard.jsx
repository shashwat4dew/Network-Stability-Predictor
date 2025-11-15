export default function WeatherCard({ weather }) {
  if (!weather) return null;
  
  return (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl shadow-lg p-6 border-2 border-blue-300">
      <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
        </svg>
        Weather Conditions
      </h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/60 rounded-lg p-4 border border-blue-200">
          <span className="text-xs text-gray-600 font-medium uppercase tracking-wide">Temperature</span>
          <p className="text-2xl font-bold text-gray-800 mt-1">{weather.temp?.toFixed(1) || 'N/A'}°C</p>
        </div>
        <div className="bg-white/60 rounded-lg p-4 border border-blue-200">
          <span className="text-xs text-gray-600 font-medium uppercase tracking-wide">Humidity</span>
          <p className="text-2xl font-bold text-gray-800 mt-1">{weather.humidity?.toFixed(1) || 'N/A'}%</p>
        </div>
        <div className="bg-white/60 rounded-lg p-4 border border-blue-200">
          <span className="text-xs text-gray-600 font-medium uppercase tracking-wide">Wind Speed</span>
          <p className="text-2xl font-bold text-gray-800 mt-1">{weather.wind?.toFixed(1) || 'N/A'} m/s</p>
        </div>
        <div className="bg-white/60 rounded-lg p-4 border border-blue-200">
          <span className="text-xs text-gray-600 font-medium uppercase tracking-wide">Rain</span>
          <p className="text-2xl font-bold text-gray-800 mt-1">{weather.rain?.toFixed(1) || '0'} mm</p>
        </div>
        <div className="bg-white/60 rounded-lg p-4 border border-blue-200">
          <span className="text-xs text-gray-600 font-medium uppercase tracking-wide">Pressure</span>
          <p className="text-2xl font-bold text-gray-800 mt-1">{weather.pressure?.toFixed(1) || 'N/A'} hPa</p>
        </div>
        <div className="bg-white/60 rounded-lg p-4 border border-blue-200">
          <span className="text-xs text-gray-600 font-medium uppercase tracking-wide">Clouds</span>
          <p className="text-2xl font-bold text-gray-800 mt-1">{weather.clouds || 'N/A'}%</p>
        </div>
      </div>
      
      {weather.weather_alert === 1 && (
        <div className="mt-6 bg-yellow-200 border-2 border-yellow-400 text-yellow-900 px-4 py-3 rounded-lg text-sm font-semibold shadow-md animate-pulse">
          <div className="flex items-center">
            <span className="text-xl mr-2">⚠️</span>
            <span>Weather Alert: Severe conditions detected</span>
          </div>
        </div>
      )}
    </div>
  );
}

