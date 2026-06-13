import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DollarSign, PieChart as PieIcon, TrendingUp } from 'lucide-react';
import { churnTrendData, revenueAtRiskData, riskDistData } from '../../data/mockData';

const Analytics = () => {
  const [metric, setMetric] = useState('rate');

  const metricConfig = {
    rate: { label: 'Churn Rate (%)', color: '#0ea5e9', formatter: (value) => `${value}%` },
    customers: { label: 'Customer Count', color: '#22c55e', formatter: (value) => value.toLocaleString() },
    revenue: { label: 'Revenue ($)', color: '#eab308', formatter: (value) => `$${value.toLocaleString()}` },
  };

  const currentMetric = metricConfig[metric];
  const headline = useMemo(() => {
    const latest = churnTrendData[churnTrendData.length - 1];
    const previous = churnTrendData[churnTrendData.length - 2];
    return {
      current: latest[metric],
      delta: latest[metric] - previous[metric],
    };
  }, [metric]);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Advanced Analytics</h1>
          <p className="text-slate-400">Deep-dive into customer retention and revenue protection metrics.</p>
        </div>
        <div className="flex rounded-lg border border-slate-800 bg-slate-900/50 p-1">
          {Object.entries(metricConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setMetric(key)}
              className={`rounded-md px-4 py-2 text-sm transition-colors ${
                metric === key ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {config.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="card">
          <p className="text-sm text-slate-400">Selected Metric</p>
          <p className="mt-2 text-2xl font-bold">{currentMetric.formatter(headline.current)}</p>
          <p className={headline.delta <= 0 ? 'mt-1 text-sm text-green-400' : 'mt-1 text-sm text-yellow-400'}>
            {headline.delta >= 0 ? '+' : ''}{currentMetric.formatter(Number(headline.delta.toFixed(1)))} vs previous month
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400">High Exposure Segment</p>
          <p className="mt-2 text-2xl font-bold">Fiber optic</p>
          <p className="mt-1 text-sm text-red-300">$78,200 revenue at risk</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-400">Best Retention Signal</p>
          <p className="mt-2 text-2xl font-bold">Two year contracts</p>
          <p className="mt-1 text-sm text-green-400">Lowest observed churn risk</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card h-[400px] flex flex-col">
          <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
            <TrendingUp size={20} className="text-brand-400" />
            <span>{currentMetric.label}</span>
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={churnTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  formatter={(value) => currentMetric.formatter(value)}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey={metric} stroke={currentMetric.color} fill={currentMetric.color} fillOpacity={0.18} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card h-[400px] flex flex-col">
          <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
            <PieIcon size={20} className="text-brand-400" />
            <span>Risk Tier Distribution</span>
          </h3>
          <div className="flex-1 min-h-0 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistData} innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                  {riskDistData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 pr-8">
              {riskDistData.map((row) => (
                <div key={row.name} className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: row.color }} />
                  <span className="text-sm text-slate-300">{row.name} ({row.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card lg:col-span-2 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
            <DollarSign size={20} className="text-brand-400" />
            <span>Revenue at Risk by Service Type ($)</span>
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueAtRiskData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis dataKey="product" type="category" stroke="#94a3b8" />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                />
                <Bar dataKey="active" stackId="a" fill="#1e293b" barSize={40} />
                <Bar dataKey="risk" stackId="a" fill="#ef4444" radius={[0, 8, 8, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
