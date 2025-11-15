export default function MetricCard({ title, value, unit, color = 'blue' }) {
  const colorClasses = {
    blue: {
      bg: 'bg-gradient-to-br from-blue-50 to-blue-100',
      border: 'border-blue-400',
      text: 'text-blue-800',
      valueText: 'text-blue-900'
    },
    green: {
      bg: 'bg-gradient-to-br from-green-50 to-green-100',
      border: 'border-green-400',
      text: 'text-green-800',
      valueText: 'text-green-900'
    },
    red: {
      bg: 'bg-gradient-to-br from-red-50 to-red-100',
      border: 'border-red-400',
      text: 'text-red-800',
      valueText: 'text-red-900'
    },
    yellow: {
      bg: 'bg-gradient-to-br from-yellow-50 to-yellow-100',
      border: 'border-yellow-400',
      text: 'text-yellow-800',
      valueText: 'text-yellow-900'
    },
    orange: {
      bg: 'bg-gradient-to-br from-orange-50 to-orange-100',
      border: 'border-orange-400',
      text: 'text-orange-800',
      valueText: 'text-orange-900'
    }
  };
  
  const colors = colorClasses[color] || colorClasses.blue;
  
  return (
    <div className={`rounded-xl p-5 border-2 ${colors.bg} ${colors.border} shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1`}>
      <h3 className={`text-sm font-semibold mb-3 ${colors.text} uppercase tracking-wide`}>{title}</h3>
      <p className={`text-3xl font-bold ${colors.valueText}`}>
        {value !== null && value !== undefined ? value.toFixed(2) : 'N/A'} 
        {unit && <span className="text-lg ml-1 font-medium">{unit}</span>}
      </p>
    </div>
  );
}

