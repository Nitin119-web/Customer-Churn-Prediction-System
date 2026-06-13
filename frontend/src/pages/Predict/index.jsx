import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrainCircuit, Download, FileSpreadsheet, Info, ShieldCheck, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { calculatePrediction } from '../../data/mockData';

const initialFormData = {
  customer_id: 'MANUAL-001',
  customer_name: 'Manual Customer',
  email: '',
  gender: 'Male',
  age: 30,
  tenure: 12,
  monthly_charges: 70,
  total_charges: 840,
  contract_type: 'Month-to-month',
  internet_service: 'Fiber optic',
  payment_method: 'Electronic check',
  tech_support: 'No',
  online_security: 'No',
  support_tickets: 0,
};

const csvHeaders = [
  'customer_id',
  'customer_name',
  'age',
  'tenure',
  'monthly_charges',
  'contract_type',
  'internet_service',
  'payment_method',
  'tech_support',
  'online_security',
  'support_tickets',
];

const Predict = () => {
  const [activeTab, setActiveTab] = useState('single');
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [bulkResults, setBulkResults] = useState([]);
  const [formData, setFormData] = useState(initialFormData);

  const handleField = (field, value) => {
    const numericFields = ['age', 'tenure', 'monthly_charges', 'total_charges', 'support_tickets'];
    setFormData((current) => ({
      ...current,
      [field]: numericFields.includes(field) ? Number(value) : value,
    }));
  };

  const handlePredict = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const result = calculatePrediction(formData);
      setPredictionResult(result);
      toast.success('Prediction complete');
    } finally {
      setLoading(false);
    }
  };

  const parseCsv = (text) => {
    const rows = text.trim().split(/\r?\n/).filter(Boolean);
    if (rows.length < 2) return [];
    const headers = rows[0].split(',').map((header) => header.trim());

    return rows.slice(1).map((row, index) => {
      const values = row.split(',').map((value) => value.trim());
      const record = headers.reduce((acc, header, headerIndex) => {
        acc[header] = values[headerIndex] ?? '';
        return acc;
      }, {});

      return {
        ...initialFormData,
        customer_id: record.customer_id || `CSV-${index + 1}`,
        customer_name: record.customer_name || `CSV Customer ${index + 1}`,
        age: Number(record.age || initialFormData.age),
        tenure: Number(record.tenure || initialFormData.tenure),
        monthly_charges: Number(record.monthly_charges || initialFormData.monthly_charges),
        total_charges: Number(record.total_charges || Number(record.tenure || initialFormData.tenure) * Number(record.monthly_charges || initialFormData.monthly_charges)),
        contract_type: record.contract_type || initialFormData.contract_type,
        internet_service: record.internet_service || initialFormData.internet_service,
        payment_method: record.payment_method || initialFormData.payment_method,
        tech_support: record.tech_support || initialFormData.tech_support,
        online_security: record.online_security || initialFormData.online_security,
        support_tickets: Number(record.support_tickets || 0),
      };
    });
  };

  const handleBulkFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    const text = await file.text();
    const rows = parseCsv(text);
    if (!rows.length) {
      toast.error('No valid customer rows found');
      return;
    }

    const results = rows.map((row) => ({
      ...row,
      ...calculatePrediction(row),
    }));
    setBulkResults(results);
    setPredictionResult(null);
    toast.success(`Processed ${results.length} customer${results.length === 1 ? '' : 's'}`);
  };

  const downloadTemplate = () => {
    const sampleRow = [
      'CSV-001',
      'Sample Customer',
      '42',
      '10',
      '88.5',
      'Month-to-month',
      'Fiber optic',
      'Electronic check',
      'No',
      'No',
      '3',
    ];
    const csv = `${csvHeaders.join(',')}\n${sampleRow.join(',')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'churnshield_prediction_template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const resultSummary = useMemo(() => {
    if (!bulkResults.length) return null;
    const high = bulkResults.filter((row) => row.risk_level === 'High').length;
    const medium = bulkResults.filter((row) => row.risk_level === 'Medium').length;
    const low = bulkResults.filter((row) => row.risk_level === 'Low').length;
    return { high, medium, low };
  }, [bulkResults]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Churn AI Predictor</h1>
        <p className="text-slate-400">Run manual or batch predictions to identify customer risk early.</p>
      </header>

      <div className="flex w-fit space-x-1 rounded-lg border border-slate-800 bg-slate-900/50 p-1">
        <button
          onClick={() => setActiveTab('single')}
          className={`flex items-center space-x-2 rounded-md px-5 py-2.5 transition-all ${
            activeTab === 'single' ? 'bg-brand-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BrainCircuit size={20} />
          <span>Single Customer</span>
        </button>
        <button
          onClick={() => setActiveTab('bulk')}
          className={`flex items-center space-x-2 rounded-md px-5 py-2.5 transition-all ${
            activeTab === 'bulk' ? 'bg-brand-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Upload size={20} />
          <span>Bulk CSV Upload</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {activeTab === 'single' ? (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handlePredict} className="card space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Customer Name</span>
                  <input className="input-field w-full" value={formData.customer_name} onChange={(event) => handleField('customer_name', event.target.value)} />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Age</span>
                  <input type="number" min="18" max="90" className="input-field w-full" value={formData.age} onChange={(event) => handleField('age', event.target.value)} />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Contract Type</span>
                  <select className="input-field w-full" value={formData.contract_type} onChange={(event) => handleField('contract_type', event.target.value)}>
                    <option>Month-to-month</option>
                    <option>One year</option>
                    <option>Two year</option>
                  </select>
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Internet Service</span>
                  <select className="input-field w-full" value={formData.internet_service} onChange={(event) => handleField('internet_service', event.target.value)}>
                    <option>Fiber optic</option>
                    <option>DSL</option>
                    <option>No</option>
                  </select>
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Payment Method</span>
                  <select className="input-field w-full" value={formData.payment_method} onChange={(event) => handleField('payment_method', event.target.value)}>
                    <option>Electronic check</option>
                    <option>Credit card</option>
                    <option>Bank transfer</option>
                    <option>Mailed check</option>
                  </select>
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Tenure (Months)</span>
                  <input type="number" min="0" className="input-field w-full" value={formData.tenure} onChange={(event) => handleField('tenure', event.target.value)} />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Monthly Charges ($)</span>
                  <input type="number" min="0" step="0.01" className="input-field w-full" value={formData.monthly_charges} onChange={(event) => handleField('monthly_charges', event.target.value)} />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Support Tickets</span>
                  <input type="number" min="0" className="input-field w-full" value={formData.support_tickets} onChange={(event) => handleField('support_tickets', event.target.value)} />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Tech Support</span>
                  <select className="input-field w-full" value={formData.tech_support} onChange={(event) => handleField('tech_support', event.target.value)}>
                    <option>Yes</option>
                    <option>No</option>
                  </select>
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-300">Online Security</span>
                  <select className="input-field w-full" value={formData.online_security} onChange={(event) => handleField('online_security', event.target.value)}>
                    <option>Yes</option>
                    <option>No</option>
                  </select>
                </label>
              </div>
              <button type="submit" disabled={loading} className="btn-primary flex w-full items-center justify-center space-x-2 py-3">
                <BrainCircuit size={20} />
                <span>{loading ? 'Analyzing...' : 'Run AI Analysis'}</span>
              </button>
            </motion.form>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card space-y-6">
              <div className="rounded-lg border-2 border-dashed border-slate-700 p-10 text-center transition-colors hover:border-brand-500/50">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-brand-500/10 text-brand-500">
                  <FileSpreadsheet size={40} />
                </div>
                <h3 className="mb-2 text-xl font-bold">Upload Batch File</h3>
                <p className="mx-auto mb-8 max-w-md text-slate-400">
                  Upload a CSV with customer fields to process many predictions at once.
                </p>
                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <label className="btn-primary cursor-pointer">
                    <input type="file" accept=".csv,text/csv" onChange={handleBulkFile} className="hidden" />
                    Choose CSV
                  </label>
                  <button type="button" onClick={downloadTemplate} className="btn-secondary flex items-center gap-2">
                    <Download size={18} />
                    <span>Template</span>
                  </button>
                </div>
              </div>

              {bulkResults.length > 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-center">
                      <p className="text-2xl font-bold text-red-400">{resultSummary.high}</p>
                      <p className="text-xs text-red-200">High</p>
                    </div>
                    <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4 text-center">
                      <p className="text-2xl font-bold text-yellow-400">{resultSummary.medium}</p>
                      <p className="text-xs text-yellow-200">Medium</p>
                    </div>
                    <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-center">
                      <p className="text-2xl font-bold text-green-400">{resultSummary.low}</p>
                      <p className="text-xs text-green-200">Low</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="text-slate-400">
                        <tr>
                          <th className="py-3">Customer</th>
                          <th className="py-3">Probability</th>
                          <th className="py-3">Risk</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {bulkResults.slice(0, 8).map((row) => (
                          <tr key={row.customer_id}>
                            <td className="py-3">{row.customer_name}</td>
                            <td className="py-3">{(row.churn_probability * 100).toFixed(1)}%</td>
                            <td className="py-3">{row.risk_level}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card border-brand-500/20 bg-slate-800/70">
            <h3 className="mb-4 flex items-center space-x-2 text-lg font-bold">
              <ShieldCheck className="text-brand-500" size={20} />
              <span>AI Insights</span>
            </h3>

            <AnimatePresence mode="wait">
              {predictionResult ? (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-6 text-center">
                    <p className="mb-1 text-sm uppercase tracking-wider text-slate-500">Churn Probability</p>
                    <p className={`text-5xl font-black ${predictionResult.churn_probability > 0.66 ? 'text-red-500' : predictionResult.churn_probability > 0.38 ? 'text-yellow-400' : 'text-green-500'}`}>
                      {(predictionResult.churn_probability * 100).toFixed(1)}%
                    </p>
                    <div className="mt-3 inline-block rounded-full bg-slate-800 px-4 py-1 text-xs font-bold uppercase text-slate-200">
                      {predictionResult.risk_level} Risk
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="shrink-0 rounded-lg bg-brand-500/10 p-2 text-brand-400">
                      <Info size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200">Business Recommendation</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">{predictionResult.recommendation}</p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="space-y-4 py-12 text-center text-slate-500">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 opacity-70">
                    <BrainCircuit size={24} />
                  </div>
                  <p className="text-sm">Run a prediction to see recommendations here.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Predict;
