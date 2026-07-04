import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Calendar, Receipt, CreditCard, ShieldAlert, CheckCircle, Clock, X, Trash2 } from 'lucide-react';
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

export const BookingHistory: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Invoice modal trigger
  const [selectedInvoiceBooking, setSelectedInvoiceBooking] = useState<Booking | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/bookings');
      // Sort bookings with most recent first
      const sorted = res.data.sort((a: Booking, b: Booking) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setBookings(sorted);
    } catch (err) {
      setError('Could not retrieve booking history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await axios.put(`/api/bookings/${bookingId}`, { bookingStatus: 'Cancelled' });
      alert('Your reservation has been cancelled.');
      fetchBookings(); // Refresh list
    } catch (err: any) {
      alert(err.response?.data?.error || 'Could not cancel reservation.');
    }
  };

  const getStatusStyle = (status: Booking['bookingStatus']) => {
    switch (status) {
      case 'CheckedIn':
        return 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20';
      case 'CheckedOut':
        return 'bg-white/5 text-white/50 border-white/10';
      case 'Confirmed':
        return 'bg-[#c5a059]/10 text-[#c5a059] border-[#c5a059]/20';
      case 'Cancelled':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto my-16 p-12 text-center text-white">
        <p className="text-white/40 animate-pulse font-light">Retrieving reservation histories...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-12 bg-[#080808] text-white">
      <div>
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold block mb-2 font-mono">My Account Portal</span>
        <h1 className="text-3xl md:text-5xl font-serif text-white tracking-wide">Reservation Ledger</h1>
        <p className="text-xs text-white/40 font-light mt-2">Review your active check-ins, past suite lodging payments, and retrieve secure invoices.</p>
      </div>

      {error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs text-center font-light">
          {error}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 bg-[#0a0a0a] border border-white/5 rounded space-y-4">
          <Calendar className="h-10 w-10 text-[#c5a059] mx-auto opacity-70" />
          <p className="text-white text-base font-serif tracking-wide">No Reservations Found</p>
          <p className="text-white/40 text-xs font-light">You have not booked any luxury suites at Horizon yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((b) => (
            <div key={b.id} className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-5 hover:border-white/10 transition-colors">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/5 pb-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.15em] block">Reference ID: {b.id.toUpperCase()}</span>
                  <h3 className="font-serif text-lg tracking-wide text-white">Suite {b.roomNumber} <span className="text-xs text-white/40 font-light font-sans ml-1">({b.roomType})</span></h3>
                </div>
                <div className="flex gap-2">
                  <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded border ${getStatusStyle(b.bookingStatus)}`}>
                    {b.bookingStatus}
                  </span>
                  <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded border ${
                    b.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {b.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="block text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest mb-1">Check-In</span>
                  <span className="text-white/80 font-light">{b.checkInDate}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest mb-1">Check-Out</span>
                  <span className="text-white/80 font-light">{b.checkOutDate}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest mb-1">Guests Count</span>
                  <span className="text-white/80 font-light">{b.numberOfGuests} Guests</span>
                </div>
                <div>
                  <span className="block text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest mb-1">Price Total</span>
                  <span className="text-[#c5a059] font-bold font-mono text-sm">${b.totalPrice}</span>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/5 print:hidden">
                <button
                  onClick={() => setSelectedInvoiceBooking(b)}
                  className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-white/70 hover:text-[#c5a059] border border-white/10 px-3.5 py-2 rounded hover:bg-white/5 transition-all cursor-pointer"
                >
                  <Receipt className="h-4 w-4 text-[#c5a059]" />
                  View Invoice
                </button>

                <div className="flex items-center gap-2.5">
                  {b.paymentStatus === 'Unpaid' && b.bookingStatus !== 'Cancelled' && (
                    <button
                      onClick={() => setSelectedInvoiceBooking(b)} // Opens detail modal to pay
                      className="bg-[#c5a059] hover:bg-[#d6b26b] text-[#080808] text-[10px] font-mono font-bold uppercase tracking-widest px-4 py-2 rounded flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-[#c5a059]/10"
                    >
                      <CreditCard className="h-4 w-4" />
                      Complete Payment
                    </button>
                  )}

                  {b.bookingStatus !== 'Cancelled' && b.bookingStatus !== 'CheckedIn' && b.bookingStatus !== 'CheckedOut' && (
                    <button
                      onClick={() => handleCancelBooking(b.id)}
                      className="text-red-400 hover:bg-red-500/10 text-[10px] font-mono font-bold uppercase tracking-widest px-3.5 py-2 rounded flex items-center gap-1.5 transition-all border border-transparent hover:border-red-500/20 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invoice rendering modal */}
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
