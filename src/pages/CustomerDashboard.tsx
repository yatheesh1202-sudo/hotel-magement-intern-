import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Calendar, Search, CreditCard, Shield, Bed, User, ArrowRight, ShieldCheck, Receipt } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';

interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  roomNumber: string;
  roomType: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  totalPrice: number;
  bookingStatus: 'Pending' | 'Confirmed' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  paymentStatus: 'Unpaid' | 'Paid';
  createdAt: string;
}

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Invoice modal
  const [selectedInvoiceBooking, setSelectedInvoiceBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get('/api/bookings');
        setBookings(res.data);
      } catch (err) {
        setError('Could not retrieve reservation details.');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const activeBookings = bookings.filter(b => b.bookingStatus !== 'Cancelled' && b.bookingStatus !== 'CheckedOut');
  const pastBookings = bookings.filter(b => b.bookingStatus === 'CheckedOut' || b.bookingStatus === 'Cancelled');
  const unpaidBookings = bookings.filter(b => b.paymentStatus === 'Unpaid' && b.bookingStatus !== 'Cancelled');

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto my-16 p-12 text-center text-white">
        <p className="text-white/40 animate-pulse font-light">Loading Horizon Guest dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-12 bg-[#080808] text-white">
      {/* Welcome banner */}
      <div className="bg-[#0a0a0a] rounded border border-white/5 p-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-8 shadow-2xl">
        <div className="space-y-2.5">
          <span className="text-[10px] font-mono uppercase text-[#c5a059] tracking-[0.2em] font-semibold block">Guest Portal</span>
          <h1 className="text-2xl sm:text-3xl font-serif text-white tracking-wide">Welcome back, {user?.name}</h1>
          <p className="text-xs text-white/40 font-light leading-relaxed max-w-xl">Manage your active check-ins, view historic bills, or schedule a new luxurious lodging experience.</p>
        </div>
        <button
          onClick={() => navigate('/rooms')}
          className="bg-[#c5a059] text-[#080808] rounded px-5 py-3 text-xs font-bold uppercase tracking-wider hover:bg-[#d6b26b] transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-lg shadow-[#c5a059]/10"
        >
          <Search className="h-4 w-4 stroke-[2]" /> Find a Suite
        </button>
      </div>

      {/* Numerical Core Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 font-mono">
        <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl flex items-center gap-4">
          <div className="h-11 w-11 rounded bg-white/5 text-[#c5a059] flex items-center justify-center font-bold text-base border border-white/5">
            {activeBookings.length}
          </div>
          <div>
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.25em]">Active Lodgings</h4>
            <span className="text-sm font-semibold text-white tracking-wide">{activeBookings.length} Suites Reserved</span>
          </div>
        </div>

        <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl flex items-center gap-4">
          <div className="h-11 w-11 rounded bg-white/5 text-[#c5a059] flex items-center justify-center font-bold text-base border border-white/5">
            {unpaidBookings.length}
          </div>
          <div>
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.25em]">Unpaid Invoices</h4>
            <span className="text-sm font-semibold text-white tracking-wide">{unpaidBookings.length} Invoices Pending</span>
          </div>
        </div>

        <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl flex items-center gap-4">
          <div className="h-11 w-11 rounded bg-white/5 text-[#c5a059] flex items-center justify-center font-bold text-base border border-white/5">
            {bookings.length}
          </div>
          <div>
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.25em]">Lifetime Stays</h4>
            <span className="text-sm font-semibold text-white tracking-wide">{bookings.length} Total Bookings</span>
          </div>
        </div>
      </div>

      {/* Grid: Active booking listings VS recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {/* Active Reservations */}
        <div className="md:col-span-2 space-y-6">
          <div className="flex justify-between items-center pb-3 border-b border-white/5">
            <h3 className="font-serif text-lg tracking-wide text-white">Active & Upcoming Stays</h3>
            <Link to="/bookings/history" className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#c5a059] hover:underline">
              Ledger History
            </Link>
          </div>

          {activeBookings.length === 0 ? (
            <div className="bg-[#0a0a0a] border border-white/5 rounded p-12 text-center space-y-4 shadow-xl">
              <Calendar className="h-8 w-8 text-[#c5a059] mx-auto opacity-70" />
              <p className="text-white/40 text-xs font-light">You do not have any active or upcoming reservations scheduled.</p>
              <button
                onClick={() => navigate('/rooms')}
                className="text-xs font-semibold text-[#c5a059] uppercase tracking-wider font-mono hover:underline cursor-pointer"
              >
                Schedule your lodging suite
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {activeBookings.map((b) => (
                <div key={b.id} className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-5 hover:border-white/10 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest block">Reference: {b.id.toUpperCase()}</span>
                      <h4 className="font-serif text-lg text-white mt-1">Suite {b.roomNumber} <span className="text-xs text-white/40 font-light font-sans ml-1">({b.roomType})</span></h4>
                    </div>
                    <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20">
                      {b.bookingStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="block text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest mb-1">Check-In</span>
                      <span className="text-white/80 font-light">{b.checkInDate}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest mb-1">Check-Out</span>
                      <span className="text-white/80 font-light">{b.checkOutDate}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest mb-1">Total Lodging Cost</span>
                      <span className="font-bold text-[#c5a059] font-mono">${b.totalPrice}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-white/5 pt-4 text-xs font-mono text-[10px] uppercase tracking-wider">
                    <button
                      onClick={() => setSelectedInvoiceBooking(b)}
                      className="flex items-center gap-1.5 text-white/60 hover:text-[#c5a059] font-bold cursor-pointer"
                    >
                      <Receipt className="h-4 w-4 text-[#c5a059]" /> View Invoice
                    </button>
                    {b.paymentStatus === 'Unpaid' && (
                      <button
                        onClick={() => navigate('/payments', { state: { booking: b } })}
                        className="bg-[#c5a059] text-[#080808] hover:bg-[#d6b26b] font-bold px-4 py-2 rounded flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-[#c5a059]/10"
                      >
                        <CreditCard className="h-4 w-4" /> Pay Invoice
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Support & Quick contact sidebar card */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-4">
            <h3 className="font-serif text-base tracking-wide text-[#c5a059]">Concierge Desk</h3>
            <p className="text-xs text-white/50 leading-relaxed font-light">
              Grand Horizon provides 24/7 premium concierge relations. Should you require room modifications, shuttle transport, or customized itinerary reservations, contact our front operators.
            </p>
            <div className="space-y-2.5 text-xs text-white/70 font-mono text-[10px] uppercase tracking-wider">
              <p>📍 Desk: <strong className="text-white">Lobby Level West</strong></p>
              <p>📞 Concierge: <strong className="text-[#c5a059]">+1 (555) 019-2834</strong></p>
            </div>
          </div>

          <div className="bg-[#0a0a0a] text-white rounded p-6 shadow-2xl space-y-4 border border-[#c5a059]/10">
            <h3 className="font-serif text-base text-[#c5a059] flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#c5a059] stroke-[1.5]" /> Security Escrow
            </h3>
            <p className="text-xs text-white/50 leading-relaxed font-light">
              All reservation ledgers are encrypted using local ledger databases, protected by multi-tier JSON Web Token authentication shields.
            </p>
            <Link to="/profile" className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#c5a059] flex items-center gap-1 hover:underline">
              Manage Security <ArrowRight className="h-3.5 w-3.5 stroke-[2]" />
            </Link>
          </div>
        </div>
      </div>

      {selectedInvoiceBooking && (
        <InvoiceModal
          isOpen={!!selectedInvoiceBooking}
          onClose={() => setSelectedInvoiceBooking(null)}
          booking={selectedInvoiceBooking}
        />
      )}
    </div>
  );
};
