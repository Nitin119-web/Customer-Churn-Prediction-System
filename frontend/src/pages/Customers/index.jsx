import { useEffect, useMemo, useState } from 'react';
import { BrainCircuit, Edit, Filter, Plus, Search, Trash2, X } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { calculatePrediction, sampleCustomers } from '../../data/mockData';

const emptyCustomer = {
  customer_id: '',
  customer_name: '',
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
  churn_status: 'Active',
};

const getStoredCustomers = () => {
  try {
    const stored = localStorage.getItem('churnshield_customers');
    return stored ? JSON.parse(stored) : sampleCustomers;
  } catch {
    return sampleCustomers;
  }
};

const Customers = () => {
  const [customers, setCustomers] = useState(getStoredCustomers);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [modalMode, setModalMode] = useState(null);
  const [formData, setFormData] = useState(emptyCustomer);
  const [editingId, setEditingId] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [source, setSource] = useState('sample');

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await axiosInstance.get('/customers');
        setCustomers(response.data);
        setSource('live');
      } catch {
        setCustomers(getStoredCustomers());
        setSource('local');
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  useEffect(() => {
    if (source !== 'live') {
      localStorage.setItem('churnshield_customers', JSON.stringify(customers));
    }
  }, [customers, source]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesSearch = !query
        || customer.customer_name.toLowerCase().includes(query)
        || customer.email?.toLowerCase().includes(query)
        || customer.customer_id.toLowerCase().includes(query);
      const matchesRisk = riskFilter === 'All' || customer.churn_status === riskFilter;
      return matchesSearch && matchesRisk;
    });
  }, [customers, riskFilter, search]);

  const openCreateModal = () => {
    const nextId = `CUS-${Math.floor(1000 + Math.random() * 9000)}`;
    setFormData({ ...emptyCustomer, customer_id: nextId });
    setEditingId(null);
    setModalMode('form');
  };

  const openEditModal = (customer) => {
    setFormData({ ...customer });
    setEditingId(customer.id);
    setModalMode('form');
  };

  const closeModal = () => {
    setModalMode(null);
    setPrediction(null);
  };

  const handleField = (field, value) => {
    const numericFields = ['age', 'tenure', 'monthly_charges', 'total_charges', 'support_tickets'];
    setFormData((current) => ({
      ...current,
      [field]: numericFields.includes(field) ? Number(value) : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...formData,
      total_charges: Number(formData.total_charges || formData.tenure * formData.monthly_charges),
    };

    try {
      if (source === 'live') {
        const response = editingId
          ? await axiosInstance.put(`/customers/${editingId}`, payload)
          : await axiosInstance.post('/customers', payload);
        setCustomers((current) => editingId
          ? current.map((customer) => (customer.id === editingId ? response.data : customer))
          : [response.data, ...current]);
      } else {
        setCustomers((current) => editingId
          ? current.map((customer) => (customer.id === editingId ? { ...payload, id: editingId } : customer))
          : [{ ...payload, id: Date.now(), created_at: new Date().toISOString() }, ...current]);
      }
      toast.success(editingId ? 'Customer updated' : 'Customer added');
      closeModal();
    } catch {
      toast.error('Could not save customer');
    }
  };

  const deleteCustomer = async (customer) => {
    const confirmed = window.confirm(`Delete ${customer.customer_name}?`);
    if (!confirmed) return;

    try {
      if (source === 'live') {
        await axiosInstance.delete(`/customers/${customer.id}`);
      }
      setCustomers((current) => current.filter((item) => item.id !== customer.id));
      toast.success('Customer removed');
    } catch {
      toast.error('Could not delete customer');
    }
  };

  const runPrediction = async (customer) => {
    try {
      let result;
      if (source === 'live') {
        const response = await axiosInstance.post(`/predict/single/${customer.id}`);
        result = response.data;
      } else {
        result = calculatePrediction(customer);
      }

      const churnStatus = result.risk_level === 'High' ? 'At Risk' : customer.churn_status;
      setCustomers((current) => current.map((item) => (
        item.id === customer.id ? { ...item, churn_status: churnStatus } : item
      )));
      setPrediction({ customer, result });
      setModalMode('prediction');
    } catch {
      toast.error('Prediction failed for this customer');
    }
  };

  const getRiskColor = (status) => {
    switch (status) {
      case 'Churned': return 'badge-high';
      case 'At Risk': return 'badge-medium';
      case 'Active': return 'badge-low';
      default: return 'bg-slate-700 text-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Customer Base</h1>
          <p className="text-slate-400">Manage customers, update account details, and run churn checks.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="badge bg-slate-800 text-slate-300 border border-slate-700">
            {source === 'live' ? 'Live API' : 'Local demo data'}
          </span>
          <button onClick={openCreateModal} className="btn-primary flex items-center space-x-2">
            <Plus size={20} />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
          <input
            type="text"
            placeholder="Search name, email, or ID..."
            className="input-field w-full pl-10"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="relative md:w-56">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <select
            className="input-field w-full pl-10"
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value)}
          >
            <option>All</option>
            <option>Active</option>
            <option>At Risk</option>
            <option>Churned</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden !p-0 border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 border-b border-slate-800">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Contract</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Tenure</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Monthly</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">Loading customers...</td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">No customers match the current filters.</td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium">{customer.customer_name}</div>
                      <div className="text-xs text-slate-500">{customer.email}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{customer.contract_type}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{customer.tenure} mo</td>
                    <td className="px-6 py-4 text-sm text-slate-300">${Number(customer.monthly_charges).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`badge ${getRiskColor(customer.churn_status)}`}>
                        {customer.churn_status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button title="Predict churn" onClick={() => runPrediction(customer)} className="p-2 hover:bg-brand-500/10 hover:text-brand-400 rounded-lg transition-colors">
                          <BrainCircuit size={18} />
                        </button>
                        <button title="Edit customer" onClick={() => openEditModal(customer)} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
                          <Edit size={18} />
                        </button>
                        <button title="Delete customer" onClick={() => deleteCustomer(customer)} className="p-2 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalMode === 'form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <form onSubmit={handleSubmit} className="card w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">{editingId ? 'Edit Customer' : 'Add Customer'}</h2>
              <button type="button" onClick={closeModal} className="rounded-lg p-2 hover:bg-slate-700">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Customer ID</span>
                <input required className="input-field w-full" value={formData.customer_id} onChange={(event) => handleField('customer_id', event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Name</span>
                <input required className="input-field w-full" value={formData.customer_name} onChange={(event) => handleField('customer_name', event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Email</span>
                <input type="email" className="input-field w-full" value={formData.email || ''} onChange={(event) => handleField('email', event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Gender</span>
                <select className="input-field w-full" value={formData.gender} onChange={(event) => handleField('gender', event.target.value)}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Age</span>
                <input type="number" min="18" max="90" className="input-field w-full" value={formData.age} onChange={(event) => handleField('age', event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Tenure</span>
                <input type="number" min="0" className="input-field w-full" value={formData.tenure} onChange={(event) => handleField('tenure', event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Monthly Charges</span>
                <input type="number" min="0" step="0.01" className="input-field w-full" value={formData.monthly_charges} onChange={(event) => handleField('monthly_charges', event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Total Charges</span>
                <input type="number" min="0" step="0.01" className="input-field w-full" value={formData.total_charges} onChange={(event) => handleField('total_charges', event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Contract</span>
                <select className="input-field w-full" value={formData.contract_type} onChange={(event) => handleField('contract_type', event.target.value)}>
                  <option>Month-to-month</option>
                  <option>One year</option>
                  <option>Two year</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Internet</span>
                <select className="input-field w-full" value={formData.internet_service} onChange={(event) => handleField('internet_service', event.target.value)}>
                  <option>Fiber optic</option>
                  <option>DSL</option>
                  <option>No</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Payment Method</span>
                <select className="input-field w-full" value={formData.payment_method} onChange={(event) => handleField('payment_method', event.target.value)}>
                  <option>Electronic check</option>
                  <option>Credit card</option>
                  <option>Bank transfer</option>
                  <option>Mailed check</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Status</span>
                <select className="input-field w-full" value={formData.churn_status} onChange={(event) => handleField('churn_status', event.target.value)}>
                  <option>Active</option>
                  <option>At Risk</option>
                  <option>Churned</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Tech Support</span>
                <select className="input-field w-full" value={formData.tech_support} onChange={(event) => handleField('tech_support', event.target.value)}>
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm text-slate-300">Online Security</span>
                <select className="input-field w-full" value={formData.online_security} onChange={(event) => handleField('online_security', event.target.value)}>
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </label>
              <label className="space-y-2 md:col-span-2">
                <span className="text-sm text-slate-300">Support Tickets</span>
                <input type="number" min="0" className="input-field w-full" value={formData.support_tickets} onChange={(event) => handleField('support_tickets', event.target.value)} />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">{editingId ? 'Save Changes' : 'Create Customer'}</button>
            </div>
          </form>
        </div>
      )}

      {modalMode === 'prediction' && prediction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="card w-full max-w-lg">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Prediction Result</h2>
              <button type="button" onClick={closeModal} className="rounded-lg p-2 hover:bg-slate-700">
                <X size={20} />
              </button>
            </div>
            <p className="text-slate-400">{prediction.customer.customer_name}</p>
            <div className="my-6 rounded-lg border border-slate-700 bg-slate-950/60 p-6 text-center">
              <p className="text-sm uppercase tracking-wider text-slate-500">Churn Probability</p>
              <p className="mt-2 text-5xl font-black text-brand-400">
                {(prediction.result.churn_probability * 100).toFixed(1)}%
              </p>
              <p className="mt-3 font-semibold">{prediction.result.risk_level} Risk</p>
            </div>
            <p className="text-sm leading-6 text-slate-300">{prediction.result.recommendation}</p>
            <button onClick={closeModal} className="btn-primary mt-6 w-full">Done</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
