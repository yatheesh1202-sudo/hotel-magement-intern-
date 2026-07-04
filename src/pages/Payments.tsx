import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CreditCard, CheckCircle, ArrowRight, ShieldCheck, ClipboardCheck, AlertCircle } from 'lucide-react';

export const Payments: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking;

  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Online' | 'Cash'>('Online');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;

    setError('');
    setLoading(true);

    try {
      // Simulate network request delays
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const res = await axios.post('/api/payments', {
        bookingId: booking.id,
        amount: booking.totalPrice,
        paymentMethod
      });

      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Payment gateway could not process transaction.');
    } finally {
      setLoading(false);
    }
  };

  if (!booking) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 border border-white/10 rounded bg-[#0a0a0a] text-center space-y-4 text-white shadow-2xl">
        <AlertCircle className="h-10 w-10 text-[#c5a059] mx-auto opacity-80" />
        <h3 className="font-serif text-lg text-[#c5a059]">No Booking Found</h3>
        <p className="text-xs text-white/40">You must make a suite reservation before checking out here.</p>
        <button onClick={() => navigate('/rooms')} className="bg-[#c5a059] text-[#080808] rounded px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-[#d6b26b]">
          Find a Suite
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-12 bg-[#080808] text-white">
      {success ? (
        <div className="bg-[#0a0a0a] border border-white/5 rounded p-8 text-center space-y-6 shadow-2xl max-w-2xl mx-auto">
          <div className="h-16 w-16 bg-[#c5a059]/10 rounded-full flex items-center justify-center text-[#c5a059] mx-auto border border-[#c5a059]/20">
            <CheckCircle className="h-9 w-9 stroke-[1.5]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-white tracking-wide">Payment Processed Successfully!</h2>
            <p className="text-xs text-white/40 font-light">Your reservation for Suite {booking.roomNumber} has been verified and fully confirmed.</p>
          </div>

          <div className="bg-[#111111] border border-white/5 rounded p-5 max-w-sm mx-auto text-left text-xs text-white/60 space-y-3 font-mono uppercase tracking-wider text-[10px]">
            <div className="flex justify-between">
              <span className="text-white/30">Booking ID</span>
              <span className="text-white font-bold">{booking.id.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/30">Amount Paid</span>
              <span className="text-[#c5a059] font-bold">${booking.totalPrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/30">Method</span>
              <span className="text-white">{paymentMethod === 'Online' ? 'Secure Credit Card' : 'Pay At Counter'}</span>
            </div>
          </div>

          <div className="flex gap-3 justify-center pt-4 font-mono text-[10px] uppercase tracking-wider">
            <button
              onClick={() => navigate('/bookings/history')}
              className="bg-[#c5a059] text-[#080808] rounded px-5 py-2.5 font-bold hover:bg-[#d6b26b] transition-all cursor-pointer"
            >
              View Booking History
            </button>
            <button
              onClick={() => navigate('/rooms')}
              className="border border-white/10 hover:bg-white/5 rounded px-5 py-2.5 font-bold text-white/80 transition-all cursor-pointer"
            >
              Back to Suites
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Payment Form */}
          <div className="md:col-span-2 bg-[#0a0a0a] rounded border border-white/5 p-8 space-y-8 shadow-2xl">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold block mb-2 font-mono">Secured Terminal</span>
              <h3 className="font-serif text-2xl tracking-wide text-white">Payment Selection</h3>
              <p className="text-xs text-white/40 font-light mt-1">Select your preferred payment medium and input card credentials below.</p>
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex gap-4 font-mono text-[10px] uppercase tracking-widest font-bold">
              <button
                type="button"
                onClick={() => setPaymentMethod('Online')}
                className={`flex-1 p-4 border rounded flex flex-col items-center gap-2.5 cursor-pointer transition-all ${
                  paymentMethod === 'Online'
                    ? 'border-[#c5a059] bg-[#c5a059]/10 text-[#c5a059]'
                    : 'border-white/10 text-white/40 hover:bg-white/5 hover:text-white'
                }`}
              >
                <CreditCard className="h-5 w-5" />
                <span>Debit/Credit Card</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash')}
                className={`flex-1 p-4 border rounded flex flex-col items-center gap-2.5 cursor-pointer transition-all ${
                  paymentMethod === 'Cash'
                    ? 'border-[#c5a059] bg-[#c5a059]/10 text-[#c5a059]'
                    : 'border-white/10 text-white/40 hover:bg-white/5 hover:text-white'
                }`}
              >
                <ClipboardCheck className="h-5 w-5" />
                <span>Pay at Counter</span>
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-6">
              {paymentMethod === 'Online' ? (
                <div className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Cardholder Name</label>
                    <input
                      type="text"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Johnathan Doe"
                      className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Card Number</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                      maxLength={19}
                      placeholder="4000 1234 5678 9010"
                      className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Expiry Date</label>
                      <input
                        type="text"
                        required
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">CVV Code</label>
                      <input
                        type="password"
                        required
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="•••"
                        maxLength={3}
                        className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#111111] border border-white/5 rounded text-xs text-white/60 leading-relaxed font-light">
                  You have chosen to pay in Cash at the Front Counter upon check-in. 
                  Our receptionists will print your final reservation ledger and collect your payment when you arrive at the lobby.
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#c5a059] text-[#080808] font-bold text-xs uppercase tracking-widest py-3 rounded hover:bg-[#d6b26b] transition-all disabled:bg-white/10 disabled:text-white/30 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#c5a059]/10"
              >
                {loading ? 'Processing Encrypted Payment...' : `Complete Payment of $${booking.totalPrice}`}
                <ArrowRight className="h-4 w-4 stroke-[2]" />
              </button>
            </form>
          </div>

          {/* Pricing Summary Sidebar */}
          <div className="md:col-span-1">
            <div className="bg-[#0a0a0a] rounded border border-white/5 p-6 text-white space-y-6 sticky top-28 shadow-2xl">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#c5a059] tracking-[0.2em] font-semibold block mb-1">Escrow Checkout</span>
                <h3 className="font-serif text-lg tracking-wide text-white">Suite {booking.roomNumber}</h3>
                <p className="text-white/40 text-xs font-light mt-0.5">{booking.roomType}</p>
              </div>

              <div className="space-y-4 text-xs text-white/60 border-t border-b border-white/5 py-5 font-mono uppercase tracking-wider text-[10px]">
                <div className="flex justify-between items-center">
                  <span className="text-white/30">Grand Total Due</span>
                  <span className="text-lg font-serif text-[#c5a059] font-bold">${booking.totalPrice}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[10px] text-white/40 font-sans leading-relaxed bg-[#111111] p-3.5 rounded border border-white/5 font-light">
                <ShieldCheck className="h-5 w-5 text-[#c5a059] shrink-0 stroke-[1.5]" />
                <span>SSL Secured connection. Your financial data is protected under robust local protocols.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
