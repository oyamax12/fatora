import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ icon, label, value, trend, trendValue, color = 'blue' }) {
  const borderColors = { blue: 'border-r-primary', green: 'border-r-success', purple: 'border-r-purple', orange: 'border-r-warning' };
  const bgColors = { blue: 'bg-primary-light', green: 'bg-success-light', purple: 'bg-purple-light', orange: 'bg-warning-light' };

  return (
    <div className={`bg-card rounded-2xl p-6 shadow-[0_1px_4px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)] border-r-4 ${borderColors[color] || borderColors.blue} hover:shadow-lg transition-shadow duration-200`}>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${bgColors[color] || bgColors.blue}`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-2xl font-extrabold text-text truncate">{value}</div>
          <div className="text-sm text-text-secondary mt-0.5">{label}</div>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-semibold mt-1 ${trend >= 0 ? 'text-success' : 'text-danger'}`}>
              {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{Math.abs(trend)}% {trend >= 0 ? 'زيادة' : 'انخفاض'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
