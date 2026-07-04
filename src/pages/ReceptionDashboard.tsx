import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ClipboardList, Calendar, Bed, CheckCircle, ArrowLeftRight, User, PlusCircle, Sparkles, Printer, UserPlus, FileCheck } from 'lucide-react';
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

interface Room {
  id: string;
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  capacity: number;
  roomStatus: 'Available' | 'Occupied' | 'Reserved' | 'Maintenance';
}

export const ReceptionDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [todayCheckIns, setTodayCheckIns] = useState<Booking[]>([]);
  const [todayCheckOuts, setTodayCheckOuts] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Invoice Modal State
  const [selectedInvoiceBooking, setSelectedInvoiceBooking] = useState<Booking | null>(null);

  // Walk-In Booking parameters
  const [walkInRoom, setWalkInRoom] = useState('');
  const [walkInCheckIn, setWalkInCheckIn] = useState('');
  const [walkInCheckOut, setWalkInCheckOut] = useState('');
  const [walkInGuests, setWalkInGuests] = useState(1);
  const [walkInEmail, setWalkInEmail] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [walkInSuccess, setWalkInSuccess] = useState('');
  const [walkInError, setWalkInError] = useState('');
  const [walkInLoading, setWalkInLoading] = useState(false);

  const fetchReceptionData = async () => {
    try {
      const res = await axios.get('/api/admin/dashboard');
      setStats(res.data.stats);
      setTodayCheckIns(res.data.todayCheckIns);
      setTodayCheckOuts(res.data.todayCheckOuts);

      const rRes = await axios.get('/api/rooms');
      setRooms(rRes.data);
    } catch (err) {
      setError('Could not retrieve receptionist records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceptionData();
  }, []);

  const handleCheckIn = async (bookingId: string) => {
    try {
      await axios.put(`/api/bookings/${bookingId}`, { bookingStatus: 'CheckedIn' });
      alert('Guest Checked-In successfully. Room status changed to Occupied.');
      fetchReceptionData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Check-in failed');
    }
  };

  const handleCheckOut = async (bookingId: string) => {
    try {
      await axios.put(`/api/bookings/${bookingId}`, { bookingStatus: 'CheckedOut', paymentStatus: 'Paid' });
      alert('Guest Checked-Out successfully. Invoice invoice fully settled. Room changed to Available.');
      fetchReceptionData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Check-out failed');
    }
  };

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWalkInError('');
    setWalkInSuccess('');
    setWalkInLoading(true);

    try {
      await axios.post('/api/bookings', {
        roomNumber: walkInRoom,
        checkInDate: walkInCheckIn,
        checkOutDate: walkInCheckOut,
        numberOfGuests: walkInGuests,
        customerEmail: walkInEmail,
        customerName: walkInName
      });

      setWalkInSuccess(`Walk-In Reservation created successfully for Room ${walkInRoom}!`);
      // Reset form fields
      setWalkInRoom('');
      setWalkInCheckIn('');
      setWalkInCheckOut('');
      setWalkInGuests(1);
      setWalkInEmail('');
      setWalkInName('');
      
      fetchReceptionData(); // Reload list
    } catch (err: any) {
      setWalkInError(err.response?.data?.error || 'Could not verify Walk-In. Check room status and timelines.');
    } finally {
      setWalkInLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto my-16 p-12 text-center text-white">
        <p className="text-white/40 animate-pulse font-light">Retrieving receptionist operational logs...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 bg-[#080808] text-white">
      <div>
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold block mb-2">Internal Staff Interface</span>
        <h1 className="text-3xl md:text-5xl font-serif text-white tracking-wide font-normal">Reception Control Command</h1>
        <p className="text-xs text-white/40 font-light mt-2">Manage live physical guest check-ins, settle ledger receipts, and register Walk-In lobby clients.</p>
      </div>

      {/* Numerical Quick Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 font-mono text-center">
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl">
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1.5">Check-Ins Today</h4>
            <span className="text-xl font-semibold text-white">{todayCheckIns.length} Guests</span>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl">
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1.5">Check-Outs Today</h4>
            <span className="text-xl font-semibold text-white">{todayCheckOuts.length} Guests</span>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl">
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1.5">Available suites</h4>
            <span className="text-xl font-semibold text-[#c5a059]">{stats.availableRooms} / {stats.totalRooms}</span>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl">
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1.5">Occupied suites</h4>
            <span className="text-xl font-semibold text-white">{stats.occupiedRooms} Suites</span>
          </div>
        </div>
      )}

      {/* Grid: Check-ins & Check-outs lists VS Walk-In booking form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Scheduled Arrivals & Departures */}
        <div className="lg:col-span-2 space-y-8">
          {/* Today's Check-ins */}
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-4">
            <h3 className="font-serif text-[#c5a059] tracking-wide text-base flex items-center gap-2 border-b border-white/5 pb-3">
              <ClipboardList className="h-4.5 w-4.5 text-[#c5a059]" /> Expected Arrivals (Check-In Logs)
            </h3>

            {todayCheckIns.length === 0 ? (
              <p className="text-xs text-white/30 py-6 text-center font-light">No expected arrivals detected for today.</p>
            ) : (
              <div className="divide-y divide-white/5">
                {todayCheckIns.map(b => (
                  <div key={b.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <h4 className="font-serif text-sm text-white">{b.customerName} <span className="text-[10px] font-mono text-white/40">({b.customerEmail})</span></h4>
                      <p className="text-xs text-white/50 font-light">Room {b.roomNumber} ({b.roomType}) • {b.numberOfGuests} Guests</p>
                    </div>
                    <div className="flex items-center gap-2.5 print:hidden font-mono text-[9px] uppercase tracking-wider">
                      <button
                        onClick={() => setSelectedInvoiceBooking(b)}
                        className="text-white/70 hover:text-white border border-white/10 px-3 py-2 rounded hover:bg-white/5 cursor-pointer"
                      >
                        Bill Details
                      </button>
                      {b.bookingStatus === 'Confirmed' && (
                        <button
                          onClick={() => handleCheckIn(b.id)}
                          className="bg-[#c5a059] text-[#080808] hover:bg-[#d6b26b] font-bold px-3 py-2 rounded flex items-center gap-1 cursor-pointer"
                        >
                          <FileCheck className="h-3.5 w-3.5" /> Check-In
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Today's Check-outs */}
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-4">
            <h3 className="font-serif text-[#c5a059] tracking-wide text-base flex items-center gap-2 border-b border-white/5 pb-3">
              <ClipboardList className="h-4.5 w-4.5 text-[#c5a059]" /> Expected Departures (Check-Out Logs)
            </h3>

            {todayCheckOuts.length === 0 ? (
              <p className="text-xs text-white/30 py-6 text-center font-light">No expected departures detected for today.</p>
            ) : (
              <div className="divide-y divide-white/5">
                {todayCheckOuts.map(b => (
                  <div key={b.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <h4 className="font-serif text-sm text-white">{b.customerName} <span className="text-[10px] font-mono text-white/40">({b.customerEmail})</span></h4>
                      <p className="text-xs text-white/50 font-light">Room {b.roomNumber} ({b.roomType}) • Total Bill: ${b.totalPrice}</p>
                    </div>
                    <div className="flex items-center gap-2.5 print:hidden font-mono text-[9px] uppercase tracking-wider">
                      <button
                        onClick={() => setSelectedInvoiceBooking(b)}
                        className="text-white/70 hover:text-white border border-white/10 px-3 py-2 rounded hover:bg-white/5 cursor-pointer"
                      >
                        Receipt
                      </button>
                      {b.bookingStatus === 'CheckedIn' && (
                        <button
                          onClick={() => handleCheckOut(b.id)}
                          className="bg-[#c5a059] text-[#080808] hover:bg-[#d6b26b] font-bold px-3 py-2 rounded flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Settle & Check-Out
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Walk-In Booking Widget Form */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-6 self-start">
          <div className="border-b border-white/5 pb-3">
            <span className="font-serif text-[#c5a059] text-base flex items-center gap-2">
              <UserPlus className="h-4.5 w-4.5" /> Walk-In Register
            </span>
          </div>

          {walkInSuccess && <p className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded text-emerald-400 text-xs font-light">{walkInSuccess}</p>}
          {walkInError && <p className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs font-light">{walkInError}</p>}

          <form onSubmit={handleWalkInSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Customer Full Name</label>
              <input
                type="text"
                required
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                placeholder="Sarah Connor"
                className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Customer Email</label>
              <input
                type="email"
                required
                value={walkInEmail}
                onChange={(e) => setWalkInEmail(e.target.value)}
                placeholder="guest@example.com"
                className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Select Suite</label>
              <select
                required
                value={walkInRoom}
                onChange={(e) => setWalkInRoom(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
              >
                <option value="" className="bg-[#111111]">Choose Available Room</option>
                {rooms.filter(r => r.roomStatus === 'Available').map(r => (
                  <option key={r.id} value={r.roomNumber} className="bg-[#111111]">
                    Room {r.roomNumber} - {r.roomType} (${r.pricePerNight})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] text-white/40 font-bold uppercase mb-1 font-mono">Check-In</label>
                <input
                  type="date"
                  required
                  value={walkInCheckIn}
                  onChange={(e) => setWalkInCheckIn(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] text-white/40 font-bold uppercase mb-1 font-mono">Check-Out</label>
                <input
                  type="date"
                  required
                  value={walkInCheckOut}
                  onChange={(e) => setWalkInCheckOut(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Number of Guests</label>
              <input
                type="number"
                min={1}
                max={6}
                required
                value={walkInGuests}
                onChange={(e) => setWalkInGuests(parseInt(e.target.value))}
                className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
              />
            </div>

            <button
              type="submit"
              disabled={walkInLoading}
              className="w-full bg-[#c5a059] text-[#080808] font-bold text-xs uppercase tracking-widest py-3 rounded hover:bg-[#d6b26b] transition-all cursor-pointer shadow-lg shadow-[#c5a059]/10"
            >
              {walkInLoading ? 'Booking...' : 'Register Walk-In Guest'}
            </button>
          </form>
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
