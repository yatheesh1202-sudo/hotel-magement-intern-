import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User, Phone, AlertCircle } from 'lucide-react';

export const Register: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post('/api/auth/register', {
        email,
        password,
        name,
        contactNumber,
        role: 'customer' // Always register as customer
      });
      login(res.data.token, res.data.user);
      navigate('/customer/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Try using a different email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-20 px-4 sm:px-0 bg-[#080808] text-white">
      <div className="bg-[#0a0a0a] rounded border border-white/5 p-8 space-y-8 shadow-2xl">
        <div className="text-center space-y-3">
          <div className="h-12 w-12 bg-[#c5a059] rounded flex items-center justify-center text-[#080808] mx-auto">
            <UserPlus className="h-5 w-5 stroke-[2]" />
          </div>
          <h2 className="text-2xl font-serif tracking-wider text-white">Create Your Account</h2>
          <p className="text-xs text-white/40 font-light">Sign up to easily explore, book, and control custom luxury suites.</p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-6">
          <div>
            <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-white/30">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all"
                placeholder="Jane Doe"
              />
            </div>
          </div>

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
                placeholder="jane@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Phone Number</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-white/30">
                <Phone className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all font-mono"
                placeholder="+1 (555) 012-3456"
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
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="text-center text-xs text-white/40 font-light">
          Already have an account?{' '}
          <Link to="/login" className="text-[#c5a059] font-semibold hover:underline">
            Sign In Instead
          </Link>
        </div>
      </div>
    </div>
  );
};
