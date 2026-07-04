import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Hotel, User as UserIcon, LogOut, Menu, X, Shield, Calendar, Bed, Settings, ClipboardList } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const navLinks = [
    { label: 'Rooms', path: '/rooms', roles: ['admin', 'receptionist', 'customer', null] },
    { label: 'About', path: '/about', roles: ['admin', 'receptionist', 'customer', null] },
    { label: 'My Bookings', path: '/bookings/history', roles: ['customer'] },
    { label: 'Dashboard', path: '/customer/dashboard', roles: ['customer'] },
    { label: 'Reception Panel', path: '/reception/dashboard', roles: ['receptionist'] },
    { label: 'Admin Command', path: '/admin/dashboard', roles: ['admin'] },
  ];

  const visibleLinks = navLinks.filter(link => {
    if (link.roles.includes(null) && !user) return true;
    if (user && link.roles.includes(user.role)) return true;
    return false;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-white font-sans selection:bg-[#c5a059] selection:text-[#080808]">
      {/* Top Banner for Local Development Demo Roles */}
      <div className="bg-[#0a0a0a] text-white/40 text-xs py-2.5 px-4 flex justify-between items-center border-b border-white/5 print:hidden">
        <div className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#c5a059] animate-pulse"></span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em]">Grand Horizon Core System</span>
        </div>
        {user ? (
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-white/60">
            <Shield className="h-3.5 w-3.5 text-[#c5a059]" />
            <span>Authorized: <strong className="text-[#c5a059] capitalize font-semibold">{user.role}</strong> ({user.name})</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 font-mono text-[10px] text-white/30 uppercase tracking-widest">
            <span>SECURE · OFFLINE PRESETS AVAILABLE</span>
          </div>
        )}
      </div>

      {/* Main Header */}
      <header className="bg-[#0a0a0a] border-b border-white/5 sticky top-0 z-40 print:hidden backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-3.5 group">
                <div className="h-10 w-10 rounded bg-[#c5a059] flex items-center justify-center text-[#080808] group-hover:bg-[#d6b26b] transition-all">
                  <Hotel className="h-5 w-5 stroke-[1.5]" />
                </div>
                <div>
                  <span className="text-lg font-serif tracking-[0.15em] text-[#c5a059] block uppercase leading-none">GRAND HORIZON</span>
                  <span className="text-[9px] font-mono tracking-[0.25em] text-white/40 uppercase mt-1 block">Luxury Suite</span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-1 items-center">
              {visibleLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded text-xs font-semibold tracking-wider uppercase transition-all ${
                    isActive(link.path)
                      ? 'bg-white/5 text-[#c5a059] border border-white/10'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* User Session actions */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold tracking-wider uppercase text-white/60 hover:text-white hover:bg-white/5 rounded transition-colors"
                  >
                    <UserIcon className="h-4 w-4 text-[#c5a059]" />
                    <span className="max-w-[120px] truncate">{user.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold tracking-wider uppercase text-red-400 hover:bg-red-500/10 rounded transition-colors border border-transparent hover:border-red-500/10 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="text-white/60 hover:text-white text-xs font-bold tracking-widest uppercase px-4 py-2 hover:bg-white/5 rounded transition-all"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="bg-[#c5a059] text-[#080808] text-xs font-bold tracking-widest uppercase px-5 py-2.5 rounded hover:bg-[#d6b26b] transition-all shadow-lg shadow-[#c5a059]/10"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded text-white/60 hover:text-white hover:bg-white/5 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/5 bg-[#0a0a0a]">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {visibleLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded text-xs font-bold tracking-wider uppercase ${
                    isActive(link.path)
                      ? 'bg-white/5 text-[#c5a059]'
                      : 'text-white/50 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="pt-4 pb-3 border-t border-white/5 px-4">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 px-2">
                    <div className="h-9 w-9 rounded-full bg-white/5 flex items-center justify-center text-[#c5a059]">
                      <UserIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{user.name}</div>
                      <div className="text-xs text-white/40">{user.email}</div>
                    </div>
                  </div>
                  <div className="space-y-1 pt-2">
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white/60 hover:bg-white/5 rounded"
                    >
                      My Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-xs font-semibold uppercase tracking-wider text-red-400 hover:bg-red-500/10 rounded cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 px-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center text-white/60 hover:text-white font-bold tracking-widest uppercase py-2 rounded hover:bg-white/5 text-xs"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center bg-[#c5a059] text-[#080808] font-bold tracking-widest uppercase py-2.5 rounded text-xs"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Stage */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#0a0a0a] text-white/80 border-t border-white/5 mt-auto py-16 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded bg-[#c5a059] flex items-center justify-center text-[#080808]">
                  <Hotel className="h-4.5 w-4.5" />
                </div>
                <span className="font-serif text-base tracking-[0.15em] uppercase text-[#c5a059]">GRAND HORIZON</span>
              </div>
              <p className="text-white/40 text-xs leading-relaxed font-light">
                Exquisite hotel services, scenic horizons, premium suites, and customized lodging solutions for your memorable stay.
              </p>
            </div>
            <div>
              <h4 className="font-serif text-xs uppercase tracking-[0.2em] text-[#c5a059] mb-6 font-medium">Quick Links</h4>
              <ul className="space-y-3.5 text-xs text-white/40">
                <li><Link to="/rooms" className="hover:text-[#c5a059] transition-colors">Our Suites</Link></li>
                <li><Link to="/about" className="hover:text-[#c5a059] transition-colors">About Horizon</Link></li>
                <li><Link to="/login" className="hover:text-[#c5a059] transition-colors">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-[#c5a059] transition-colors">Register Account</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-xs uppercase tracking-[0.2em] text-[#c5a059] mb-6 font-medium">Services</h4>
              <ul className="space-y-3.5 text-xs text-white/40">
                <li>Luxury Lodgings</li>
                <li>Spa & Leisure Wellness</li>
                <li>Private Helipad Lounges</li>
                <li>24/7 Butler & Concierge</li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-xs uppercase tracking-[0.2em] text-[#c5a059] mb-6 font-medium">Contact</h4>
              <ul className="space-y-3.5 text-xs text-white/40 font-light">
                <li>100 Luxury Boulevard, SF</li>
                <li>+1 (555) 019-2834</li>
                <li>concierge@grandhorizon.com</li>
                <li className="text-[10px] font-mono text-white/20">SYSTEM: SECURE · LIVE</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/5 mt-16 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
            <p className="text-white/30">
              &copy; {new Date().getFullYear()} Grand Horizon Resort & Spa. All rights reserved.
            </p>
            <div className="flex gap-4 text-white/20 font-mono text-[10px]">
              <span>FRONTEND: REACT + TAILWIND CSS</span>
              <span>•</span>
              <span>BACKEND: NODE + EXPRESS</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
