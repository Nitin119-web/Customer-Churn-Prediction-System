import { useState } from 'react';
import { Activity, CheckCircle, Database, RefreshCw, Shield, UserCog } from 'lucide-react';
import toast from 'react-hot-toast';
import { modelRows, systemUsers } from '../../data/mockData';

const Admin = () => {
  const [models, setModels] = useState(modelRows);
  const [users, setUsers] = useState(systemUsers);
  const [retraining, setRetraining] = useState(false);

  const retrainModels = () => {
    setRetraining(true);
    setTimeout(() => {
      setModels((current) => current.map((model, index) => ({
        ...model,
        accuracy: index === 0 ? '96.1%' : model.accuracy,
        date: '2026-06-13',
      })));
      setRetraining(false);
      toast.success('Model retraining simulation complete');
    }, 900);
  };

  const activateModel = (name) => {
    setModels((current) => current.map((model) => ({
      ...model,
      status: model.name === name ? 'Active' : model.status === 'Active' ? 'Ready' : model.status,
    })));
    toast.success(`${name} is now active`);
  };

  const toggleUserStatus = (email) => {
    setUsers((current) => current.map((user) => (
      user.email === email
        ? { ...user, status: user.status === 'Active' ? 'Suspended' : 'Active' }
        : user
    )));
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Admin Console</h1>
        <p className="text-slate-400">System configuration, user management, and model orchestration.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
              <h3 className="text-lg font-bold flex items-center space-x-2">
                <Database size={20} className="text-brand-500" />
                <span>AI Model Management</span>
              </h3>
              <button onClick={retrainModels} disabled={retraining} className="btn-secondary text-sm flex items-center justify-center space-x-2">
                <RefreshCw size={16} className={retraining ? 'animate-spin' : ''} />
                <span>{retraining ? 'Retraining...' : 'Retrain All'}</span>
              </button>
            </div>
            <div className="space-y-4">
              {models.map((model) => (
                <div key={model.name} className="flex flex-col gap-4 rounded-lg border border-slate-800 bg-slate-900/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`h-2 w-2 rounded-full ${model.status === 'Active' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-slate-600'}`} />
                    <div>
                      <p className="font-semibold">{model.name}</p>
                      <p className="text-xs text-slate-500">Last trained: {model.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-8">
                    <div className="text-right">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">Accuracy</p>
                      <p className="font-bold text-brand-400">{model.accuracy}</p>
                    </div>
                    {model.status === 'Active' ? (
                      <span className="badge badge-low">Active</span>
                    ) : (
                      <button onClick={() => activateModel(model.name)} className="text-xs font-bold text-brand-400 hover:text-brand-300">
                        Activate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center space-x-2">
                <UserCog size={20} className="text-brand-500" />
                <span>System Users</span>
              </h3>
              <button
                onClick={() => {
                  setUsers((current) => [...current, {
                    name: 'New Analyst',
                    role: 'Analyst',
                    email: `analyst${current.length + 1}@churnshield.local`,
                    status: 'Invited',
                  }]);
                  toast.success('Demo user invited');
                }}
                className="btn-secondary text-sm"
              >
                Invite User
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    <th className="py-3">Name</th>
                    <th className="py-3">Role</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map((user) => (
                    <tr key={user.email}>
                      <td className="py-3">
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </td>
                      <td className="py-3">{user.role}</td>
                      <td className="py-3">
                        <span className={`badge ${user.status === 'Active' ? 'badge-low' : user.status === 'Suspended' ? 'badge-high' : 'bg-slate-700 text-slate-300'}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button onClick={() => toggleUserStatus(user.email)} className="text-brand-400 hover:text-brand-300">
                          {user.status === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card bg-brand-600/5 border-brand-500/20">
            <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
              <Activity size={20} className="text-brand-500" />
              <span>System Health</span>
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">API Latency</span>
                <span className="text-green-400">24ms</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">DB Connections</span>
                <span className="text-white">Active (12)</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Model Load Time</span>
                <span className="text-white">0.4s</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-4">
                <div className="bg-brand-500 h-full w-[85%]" />
              </div>
              <p className="text-[10px] text-slate-500 text-center">System uptime: 99.98% (last 30 days)</p>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
              <Shield size={20} className="text-brand-500" />
              <span>Security Checks</span>
            </h3>
            <div className="space-y-3">
              {['Role permissions verified', 'Prediction logs enabled', 'CSV uploads scanned'].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-lg bg-slate-900/60 p-3 text-sm">
                  <CheckCircle size={17} className="text-green-400" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
