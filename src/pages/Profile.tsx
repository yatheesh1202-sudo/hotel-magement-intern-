import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Key, Shield, CheckCircle, AlertCircle } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [contactNumber, setContactNumber] = useState(user?.contactNumber || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.put('/api/auth/profile', {
        name,
        contactNumber,
        password: password || undefined
      });
      updateUser(res.data.user);
      setSuccess('Profile updated successfully!');
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Profile update failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 border border-white/5 rounded bg-[#0a0a0a] text-center text-white">
        <p className="text-white/40 font-light">Please sign in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-12 bg-[#080808] text-white">
      <div>
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold block mb-2 font-mono">My Identity</span>
        <h1 className="text-3xl md:text-5xl font-serif text-white tracking-wide font-normal">Your Profile Account</h1>
        <p className="text-xs text-white/40 font-light mt-2">Manage your lodging details, registered phone numbers, and secure credential keys.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {/* Profile Card Summary */}
        <div className="bg-[#0a0a0a] rounded border border-white/5 p-6 text-white space-y-6 md:col-span-1 self-start shadow-2xl">
          <div className="space-y-4 text-center">
            <div className="h-16 w-16 bg-[#c5a059] rounded flex items-center justify-center border border-white/10 text-[#080808] font-bold text-xl uppercase mx-auto">
              {user.name.slice(0, 2)}
            </div>
            <div>
              <h3 className="font-serif text-lg tracking-wide text-white">{user.name}</h3>
              <p className="text-xs text-white/40 mt-1 font-light">{user.email}</p>
            </div>
          </div>

          <div className="border-t border-white/5 pt-5 space-y-4 text-[10px] font-mono uppercase tracking-wider text-white/60">
            <div className="flex items-center gap-2.5">
              <Shield className="h-4 w-4 text-[#c5a059] shrink-0" />
              <span>Role: <strong className="font-bold text-[#c5a059]">{user.role}</strong></span>
            </div>
            <div className="flex items-center gap-2.5">
              <User className="h-4 w-4 text-white/30 shrink-0" />
              <span className="truncate">ID: {user.id}</span>
            </div>
          </div>
        </div>

        {/* Edit Profile Form */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded p-8 md:col-span-2 space-y-8 shadow-2xl">
          <h3 className="font-serif text-xl text-[#c5a059] tracking-wide">Account Information</h3>

          {success && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded text-emerald-400 text-xs flex items-center gap-2.5 font-light">
              <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs flex items-center gap-2.5 font-light">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Contact Number</label>
                <input
                  type="text"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>

            <div className="border-t border-white/5 pt-6 space-y-5">
              <h4 className="font-serif text-sm text-[#c5a059] tracking-wide">Change Credentials Password</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">New Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-[#c5a059] text-[#080808] font-bold text-xs uppercase tracking-widest px-6 py-3 rounded hover:bg-[#d6b26b] transition-all disabled:bg-white/10 disabled:text-white/30 cursor-pointer shadow-lg shadow-[#c5a059]/10"
            >
              {loading ? 'Updating Identity...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
