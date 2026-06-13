import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, UserX, AlertTriangle, TrendingDown, DollarSign } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import axiosInstance from '../../api/axiosInstance';
import { churnTrendData, riskDistData, sampleCustomers } from '../../data/mockData';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [source, setSource] = useState('sample');

  const sampleStats = useMemo(() => {
    const total = sampleCustomers.length;
    const churned = sampleCustomers.filter((customer) => customer.churn_status === 'Churned').length;
    const atRisk = sampleCustomers.filter((customer) => customer.churn_status === 'At Risk').length;
    const revenueAtRisk = sampleCustomers
      .filter((customer) => ['At Risk', 'Churned'].includes(customer.churn_status))
      .reduce((sum, customer) => sum + Number(customer.monthly_charges || 0), 0);

    return {
      total_customers: total,
      churned_customers: churned,
      at_risk_customers: atRisk,
      churn_rate: total ? (churned / total) * 100 : 0,
      revenue_at_risk: revenueAtRisk,
    };
  }, []);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await axiosInstance.get('/analytics/dashboard');
        setStats(response.data);
        setSource('live');
      } catch {
        setStats(sampleStats);
        setSource('sample');
      }
    };

    loadStats();
  }, [sampleStats]);

  const currentStats = stats || sampleStats;
  const statCards = [
    { label: 'Total Customers', value: currentStats.total_customers.toLocaleString(), icon: Users, color: 'text-blue-400' },
    { label: 'Churn Rate', value: `${currentStats.churn_rate.toFixed(1)}%`, icon: TrendingDown, color: 'text-red-400' },
    { label: 'At Risk', value: currentStats.at_risk_customers.toLocaleString(), icon: AlertTriangle, color: 'text-yellow-400' },
    { label: 'Revenue at Risk', value: `$${currentStats.revenue_at_risk.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, icon: DollarSign, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Churn Overview</h1>
          <p className="text-slate-400">Real-time health pulse of your customer base.</p>
        </div>
        <span className="badge bg-slate-800 text-slate-300 border border-slate-700">
          {source === 'live' ? 'Live API data' : 'Sample workspace data'}
        </span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card flex items-center space-x-4"
          >
            <div className={`p-3 rounded-lg bg-slate-900 ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-400">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card h-[340px] flex flex-col">
          <h3 className="text-lg font-semibold mb-4">Churn Trend (Last 12 Months)</h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={churnTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="rate" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.18} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card h-[340px] flex flex-col">
          <h3 className="text-lg font-semibold mb-4">Risk Distribution</h3>
          <div className="flex-1 min-h-0 flex items-center gap-6">
            <ResponsiveContainer width="65%" height="100%">
              <PieChart>
                <Pie data={riskDistData} dataKey="value" innerRadius={70} outerRadius={105} paddingAngle={5}>
                  {riskDistData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {riskDistData.map((item) => (
                <div key={item.name} className="flex items-center gap-3 text-sm text-slate-300">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Priority Watchlist</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sampleCustomers.filter((customer) => customer.churn_status !== 'Active').slice(0, 3).map((customer) => (
            <div key={customer.id} className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{customer.customer_name}</p>
                <UserX size={18} className={customer.churn_status === 'Churned' ? 'text-red-400' : 'text-yellow-400'} />
              </div>
              <p className="mt-1 text-sm text-slate-400">{customer.contract_type} · {customer.tenure} months</p>
              <p className="mt-3 text-sm text-slate-300">${customer.monthly_charges.toFixed(2)} monthly value</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
