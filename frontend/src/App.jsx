import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Predict from './pages/Predict';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import Admin from './pages/Admin';
import useAuthStore from './store/authStore';
import { ShieldCheck } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const login = (event) => {
    event.preventDefault();
    setAuth({ name: 'Demo Analyst', role: 'Analyst' }, 'demo-token');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <form onSubmit={login} className="card w-full max-w-md space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-500 text-white">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">ChurnShield</h1>
            <p className="text-sm text-slate-400">Demo analyst workspace</p>
          </div>
        </div>
        <label className="space-y-2 block">
          <span className="text-sm text-slate-300">Email</span>
          <input className="input-field w-full" type="email" defaultValue="analyst@churnshield.local" />
        </label>
        <label className="space-y-2 block">
          <span className="text-sm text-slate-300">Password</span>
          <input className="input-field w-full" type="password" defaultValue="password" />
        </label>
        <button type="submit" className="btn-primary w-full py-3">Enter Dashboard</button>
      </form>
    </div>
  );
};

const Layout = ({ children }) => (
  <div className="flex min-h-screen bg-slate-950 text-slate-100">
    <Sidebar />
    <main className="flex-1 ml-64 p-8">
      {children}
    </main>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        
        <Route path="/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
        
        <Route path="/predict" element={<ProtectedRoute><Predict /></ProtectedRoute>} />
        
        <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
        
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        
        <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
