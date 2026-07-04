import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Shield, Mail, Lock, LogIn, AlertCircle, Sparkles } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
 
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      login(res.data.token, res.data.user);

      // Redirect based on user role
      const userRole = res.data.user.role;
      if (userRole === 'admin') {
        navigate('/admin/dashboard');
      } else if (userRole === 'receptionist') {
        navigate('/reception/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role: 'admin' | 'receptionist' | 'customer') => {
    setError('');
    setLoading(true);

    let quickEmail = 'customer@hotel.com';
    let quickPass = 'customer123';

    if (role === 'admin') {
      quickEmail = 'admin@hotel.com';
      quickPass = 'admin123';
    } else if (role === 'receptionist') {
      quickEmail = 'staff@hotel.com';
      quickPass = 'staff123';
    }

    try {
      const res = await axios.post('/api/auth/login', { email: quickEmail, password: quickPass });
      login(res.data.token, res.data.user);

      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'receptionist') {
        navigate('/reception/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err: any) {
      setError('Preset login failed. Restructuring server...');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-20 px-4 sm:px-0 bg-[#080808] text-white">
      <div className="bg-[#0a0a0a] rounded border border-white/5 p-8 space-y-8 shadow-2xl">
        <div className="text-center space-y-3">
          <div className="h-12 w-12 bg-[#c5a059] rounded flex items-center justify-center text-[#080808] mx-auto">
            <LogIn className="h-5 w-5 stroke-[2]" />
          </div>
          <h2 className="text-2xl font-serif tracking-wider text-white">Sign In to Horizon</h2>
          <p className="text-xs text-white/40 font-light">Access your custom reservations, dashboards, and profile.</p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-white/30">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-white/30">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#c5a059] text-[#080808] rounded py-3 text-xs font-bold uppercase tracking-widest hover:bg-[#d6b26b] transition-all disabled:bg-white/10 disabled:text-white/30 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#c5a059]/10"
          >
            {loading ? 'Verifying Account...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-white/40 font-light">
          New to Grand Horizon?{' '}
          <Link to="/register" className="text-[#c5a059] font-semibold hover:underline">
            Create an Account
          </Link>
        </div>

        {/* Demo Fast Logins Preset Panel */}
        <div className="border-t border-white/5 pt-6 space-y-4">
          <div className="flex items-center justify-center gap-2 text-[10px] font-semibold text-white/30 uppercase tracking-[0.2em] font-mono">
            <Sparkles className="h-3.5 w-3.5 text-[#c5a059]" />
            <span>Reviewer Fast Presets</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() => handleQuickLogin('admin')}
              className="flex flex-col items-center justify-center p-3 border border-white/5 rounded bg-white/5 hover:border-white/15 text-[10px] font-semibold uppercase tracking-wider text-white/70 hover:text-white transition-all group cursor-pointer"
            >
              <Shield className="h-4 w-4 text-[#c5a059] mb-1 group-hover:scale-115 transition-transform" />
              <span>Admin</span>
            </button>
            <button
              onClick={() => handleQuickLogin('receptionist')}
              className="flex flex-col items-center justify-center p-3 border border-white/5 rounded bg-white/5 hover:border-white/15 text-[10px] font-semibold uppercase tracking-wider text-white/70 hover:text-white transition-all group cursor-pointer"
            >
              <Shield className="h-4 w-4 text-[#c5a059] mb-1 group-hover:scale-115 transition-transform" />
              <span>Staff</span>
            </button>
            <button
              onClick={() => handleQuickLogin('customer')}
              className="flex flex-col items-center justify-center p-3 border border-white/5 rounded bg-white/5 hover:border-white/15 text-[10px] font-semibold uppercase tracking-wider text-white/70 hover:text-white transition-all group cursor-pointer"
            >
              <Shield className="h-4 w-4 text-[#c5a059] mb-1 group-hover:scale-115 transition-transform" />
              <span>Guest</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
