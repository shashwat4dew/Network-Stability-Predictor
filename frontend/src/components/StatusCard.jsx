export default function StatusCard({ status, alert, severity }) {
  const isStable = status === 'stable';
  
  // Severity configuration
  const severityConfig = {
    low: {
      label: 'Low',
      color: 'yellow',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-500',
      textColor: 'text-yellow-700',
      badgeBg: 'bg-yellow-100',
      badgeText: 'text-yellow-800'
    },
    medium: {
      label: 'Medium',
      color: 'orange',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-500',
      textColor: 'text-orange-700',
      badgeBg: 'bg-orange-100',
      badgeText: 'text-orange-800'
    },
    high: {
      label: 'High',
      color: 'red',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-500',
      textColor: 'text-red-700',
      badgeBg: 'bg-red-100',
      badgeText: 'text-red-800'
    }
  };
  
  const severityInfo = severityConfig[severity] || severityConfig.low;
  
  // Determine card colors based on status and severity
  let cardBg, cardBorder, statusColor, iconColor, icon;
  
  if (isStable) {
    cardBg = 'bg-gradient-to-br from-green-50 to-emerald-50';
    cardBorder = 'border-2 border-green-500';
    statusColor = 'text-green-700';
    iconColor = 'text-green-500';
    icon = '✓';
  } else {
    if (severity === 'high') {
      cardBg = 'bg-gradient-to-br from-red-50 to-rose-50';
      cardBorder = 'border-2 border-red-600';
      statusColor = 'text-red-700';
      iconColor = 'text-red-600';
    } else if (severity === 'medium') {
      cardBg = 'bg-gradient-to-br from-orange-50 to-amber-50';
      cardBorder = 'border-2 border-orange-500';
      statusColor = 'text-orange-700';
      iconColor = 'text-orange-600';
    } else {
      cardBg = 'bg-gradient-to-br from-yellow-50 to-amber-50';
      cardBorder = 'border-2 border-yellow-500';
      statusColor = 'text-yellow-700';
      iconColor = 'text-yellow-600';
    }
    icon = '⚠';
  }
  
  return (
    <div className={`rounded-xl p-6 shadow-lg ${cardBg} ${cardBorder} transition-all hover:shadow-xl`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Network Status</h2>
          <p className={`text-4xl font-bold ${statusColor} transition-colors`}>
            {status.toUpperCase()}
          </p>
        </div>
        <div className={`text-6xl ${iconColor} transition-colors`}>
          {icon}
        </div>
      </div>
      
      {severity && (
        <div className={`inline-flex items-center px-3 py-1 rounded-full ${severityInfo.badgeBg} ${severityInfo.badgeText} text-sm font-semibold mb-3`}>
          <span className="w-2 h-2 rounded-full mr-2 bg-current animate-pulse"></span>
          Severity: {severityInfo.label}
        </div>
      )}
      
      {alert && (
        <div className={`mt-4 ${severity === 'high' ? 'bg-red-200 border-red-500' : severity === 'medium' ? 'bg-orange-200 border-orange-500' : 'bg-yellow-200 border-yellow-500'} border-2 text-gray-800 px-4 py-3 rounded-lg animate-pulse shadow-md`}>
          <div className="flex items-center">
            <span className="text-2xl mr-2">⚠️</span>
            <span className="font-semibold">ALERT: Network instability detected</span>
          </div>
        </div>
      )}
    </div>
  );
}


