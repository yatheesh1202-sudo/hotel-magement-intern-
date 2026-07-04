import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Bed, Users, Calendar, ArrowRight, ShieldCheck, CreditCard, AlertCircle, Sparkles } from 'lucide-react';

interface Room {
  id: string;
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  capacity: number;
}

export const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Fields
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);

  // Walk-In form fields (Visible only to Admin & Receptionist)
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');

  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await axios.get(`/api/rooms/${id}`);
        setRoom(res.data);
      } catch (err) {
        setError('Room information could not be retrieved.');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id]);

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const nights = calculateNights();
  const totalPrice = room ? nights * room.pricePerNight : 0;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (nights <= 0) {
      setError('Check-out date must occur after Check-in date.');
      return;
    }

    if (room && guests > room.capacity) {
      setError(`Guest count exceeds maximum suite capacity of ${room.capacity}.`);
      return;
    }

    setBookingLoading(true);
    try {
      const isStaff = user?.role === 'admin' || user?.role === 'receptionist';
      const payload: any = {
        roomNumber: room?.roomNumber,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        numberOfGuests: guests
      };

      if (isStaff && customerEmail) {
        payload.customerEmail = customerEmail;
        payload.customerName = customerName || 'Walk-In Guest';
      }

      const res = await axios.post('/api/bookings', payload);
      
      // Navigate to payments processing screen or booking list
      if (isStaff) {
        navigate('/reception/dashboard');
      } else {
        // Customers are redirected to the payments page for simulated payment processing
        navigate('/payments', { state: { booking: res.data.booking } });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Booking reservation failed. Room may be booked on selected dates.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto my-12 text-center p-8 text-white">
        <p className="text-white/40 animate-pulse font-light">Loading suite configuration...</p>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="max-w-md mx-auto my-16 text-center p-8 bg-[#0a0a0a] border border-white/5 rounded space-y-4">
        <p className="text-white/40 font-light">Suite not found.</p>
        <button onClick={() => navigate('/rooms')} className="bg-[#c5a059] text-[#080808] rounded px-5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer">
          Return to Rooms
        </button>
      </div>
    );
  }

  const isStaff = user?.role === 'admin' || user?.role === 'receptionist';

  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-12 bg-[#080808] text-white">
      <div>
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold block mb-2">Bespoke Reservation</span>
        <h1 className="text-3xl md:text-5xl font-serif text-white tracking-wide">Suite Booking Checkout</h1>
        <p className="text-xs text-white/40 font-light mt-2">Specify your stay timeline, check-out dates, and secure guest records.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {/* Booking Form */}
        <div className="md:col-span-2 bg-[#0a0a0a] rounded border border-white/5 p-8 space-y-8 shadow-2xl">
          <div className="flex items-center gap-2.5 text-[#c5a059] font-bold border-b border-white/5 pb-4 text-xs font-mono uppercase tracking-widest">
            <Calendar className="h-4.5 w-4.5 stroke-[1.5]" /> Date & Guest Details
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleBookingSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Check-In Date</label>
                <input
                  type="date"
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Check-Out Date</label>
                <input
                  type="date"
                  required
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Number of Guests</label>
              <select
                value={guests}
                onChange={(e) => setGuests(parseInt(e.target.value))}
                className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
              >
                {Array.from({ length: room.capacity }).map((_, i) => (
                  <option key={i + 1} value={i + 1} className="bg-[#111111]">
                    {i + 1} {i + 1 === 1 ? 'Guest' : 'Guests'} (Max: {room.capacity})
                  </option>
                ))}
              </select>
            </div>

            {/* Walk-In Booking Details for Staff */}
            {isStaff && (
              <div className="border-t border-white/5 pt-6 space-y-6">
                <div className="flex items-center gap-2 text-[10px] font-semibold text-white/40 uppercase tracking-[0.2em] font-mono">
                  <Sparkles className="h-4 w-4 text-[#c5a059]" />
                  <span>Reception Walk-In Customer Credentials</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Customer Email</label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="guest@example.com"
                      className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Customer Name</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Jane Cooper"
                      className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={bookingLoading}
              className="w-full bg-[#c5a059] text-[#080808] font-bold text-xs uppercase tracking-widest py-3 rounded hover:bg-[#d6b26b] transition-all disabled:bg-white/10 disabled:text-white/30 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#c5a059]/15"
            >
              {bookingLoading ? 'Validating Availability...' : isStaff ? 'Confirm Walk-In Booking' : 'Proceed to Payments'}
              <ArrowRight className="h-4 w-4 stroke-[2]" />
            </button>
          </form>
        </div>

        {/* Pricing Sidebar */}
        <div className="md:col-span-1">
          <div className="bg-[#0a0a0a] rounded border border-white/5 p-6 text-white space-y-6 sticky top-28 shadow-2xl">
            <div>
              <span className="text-[10px] font-mono uppercase text-[#c5a059] tracking-[0.2em] font-semibold block mb-1">Stay Summary</span>
              <h3 className="font-serif text-lg tracking-wide text-white">Suite {room.roomNumber}</h3>
              <p className="text-white/40 text-xs font-light mt-0.5">{room.roomType}</p>
            </div>

            <div className="space-y-4 text-xs text-white/60 border-t border-b border-white/5 py-5 font-mono uppercase tracking-wider text-[10px]">
              <div className="flex justify-between items-center">
                <span className="text-white/30">Price per Night</span>
                <span className="font-bold text-white">${room.pricePerNight}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/30">Nights Selected</span>
                <span className="font-bold text-white">{nights}</span>
              </div>
              <div className="flex justify-between items-center border-t border-white/5 pt-4 text-xs font-bold text-white">
                <span className="text-white/40">Est. Price Total</span>
                <span className="text-lg text-[#c5a059] font-serif font-bold">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[10px] text-white/40 font-sans leading-relaxed bg-[#111111] p-3.5 rounded border border-white/5 font-light">
              <ShieldCheck className="h-5 w-5 text-[#c5a059] shrink-0 stroke-[1.5]" />
              <span>Complimentary cancellations up to 24h prior to selected check-in date.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
