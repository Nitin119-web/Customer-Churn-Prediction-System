import { useMemo, useState } from 'react';
import { Download, FileText, Filter, Printer, TrendingDown } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { churnTrendData, revenueAtRiskData, riskDistData, sampleCustomers } from '../../data/mockData';

const reportTypes = ['Executive Summary', 'Retention Pipeline', 'Revenue Exposure'];

const Reports = () => {
  const [reportType, setReportType] = useState(reportTypes[0]);
  const [period, setPeriod] = useState('Last 12 months');

  const reportMetrics = useMemo(() => {
    const totalCustomers = sampleCustomers.length;
    const atRisk = sampleCustomers.filter((customer) => customer.churn_status === 'At Risk');
    const churned = sampleCustomers.filter((customer) => customer.churn_status === 'Churned');
    const revenueAtRisk = [...atRisk, ...churned].reduce((sum, customer) => sum + customer.monthly_charges, 0);
    const averageChurn = churnTrendData.reduce((sum, row) => sum + row.rate, 0) / churnTrendData.length;

    return {
      totalCustomers,
      atRisk: atRisk.length,
      churned: churned.length,
      revenueAtRisk,
      averageChurn,
    };
  }, []);

  const downloadCsv = () => {
    const headers = ['customer_id', 'customer_name', 'status', 'monthly_charges', 'contract_type', 'support_tickets'];
    const rows = sampleCustomers.map((customer) => [
      customer.customer_id,
      customer.customer_name,
      customer.churn_status,
      customer.monthly_charges,
      customer.contract_type,
      customer.support_tickets,
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'churnshield_report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Business Reports</h1>
          <p className="text-slate-400">Generate retention, churn, and revenue exposure reports.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button onClick={() => window.print()} className="btn-secondary flex items-center justify-center gap-2">
            <Printer size={18} />
            <span>Print</span>
          </button>
          <button onClick={downloadCsv} className="btn-primary flex items-center justify-center gap-2">
            <Download size={18} />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      <div className="card">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="space-y-2">
            <span className="text-sm text-slate-300">Report Type</span>
            <select className="input-field w-full" value={reportType} onChange={(event) => setReportType(event.target.value)}>
              {reportTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-sm text-slate-300">Period</span>
            <select className="input-field w-full" value={period} onChange={(event) => setPeriod(event.target.value)}>
              <option>Last 30 days</option>
              <option>Last quarter</option>
              <option>Last 12 months</option>
            </select>
          </label>
          <div className="flex items-end">
            <button className="btn-secondary flex w-full items-center justify-center gap-2">
              <Filter size={18} />
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </div>

      <section className="card space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">{reportType}</h2>
            <p className="text-sm text-slate-400">{period} · Generated in browser</p>
          </div>
          <FileText className="text-brand-400" size={28} />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
            <p className="text-sm text-slate-400">Customers</p>
            <p className="mt-2 text-2xl font-bold">{reportMetrics.totalCustomers}</p>
          </div>
          <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
            <p className="text-sm text-slate-400">At Risk</p>
            <p className="mt-2 text-2xl font-bold text-yellow-400">{reportMetrics.atRisk}</p>
          </div>
          <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
            <p className="text-sm text-slate-400">Churned</p>
            <p className="mt-2 text-2xl font-bold text-red-400">{reportMetrics.churned}</p>
          </div>
          <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
            <p className="text-sm text-slate-400">Revenue Exposure</p>
            <p className="mt-2 text-2xl font-bold">${reportMetrics.revenueAtRisk.toFixed(0)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-[320px]">
            <h3 className="mb-4 flex items-center gap-2 font-semibold">
              <TrendingDown size={18} className="text-brand-400" />
              Churn Rate by Month
            </h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={churnTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
                <Bar dataKey="rate" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold">Narrative Summary</h3>
            <p className="text-sm leading-6 text-slate-300">
              Average churn for the selected period is {reportMetrics.averageChurn.toFixed(1)}%.
              Month-to-month contracts and high support ticket volume remain the strongest visible retention risks.
            </p>
            <div className="space-y-3">
              {riskDistData.map((row) => (
                <div key={row.name}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{row.name}</span>
                    <span className="text-slate-400">{row.value.toLocaleString()}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-900">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, row.value / 40)}%`, backgroundColor: row.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <h3 className="mb-4 text-lg font-bold">Revenue Exposure Detail</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {revenueAtRiskData.map((row) => (
            <div key={row.product} className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
              <div className="mb-2 flex justify-between">
                <span className="font-medium">{row.product}</span>
                <span className="text-red-300">${row.risk.toLocaleString()}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-red-400" style={{ width: `${(row.risk / (row.active + row.risk)) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Reports;
