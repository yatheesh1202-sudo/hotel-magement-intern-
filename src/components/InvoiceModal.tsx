import React from 'react';
import { X, Printer, CheckCircle, CreditCard, Building } from 'lucide-react';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: {
    id: string;
    customerName: string;
    customerEmail: string;
    roomNumber: string;
    roomType: string;
    checkInDate: string;
    checkOutDate: string;
    numberOfGuests: number;
    totalPrice: number;
    bookingStatus: string;
    paymentStatus: string;
    createdAt: string;
  };
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, booking }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const calculateNights = () => {
    const start = new Date(booking.checkInDate);
    const end = new Date(booking.checkOutDate);
    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const nights = calculateNights();
  const subtotal = booking.totalPrice;
  const taxRate = 0.12; // 12% luxury/hotel tax
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const grandTotal = subtotal + tax;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0a0a0a] rounded border border-white/10 shadow-2xl max-w-2xl w-full overflow-hidden text-white">
        {/* Header toolbar */}
        <div className="bg-[#111111] px-6 py-4 flex items-center justify-between text-white border-b border-white/5 print:hidden">
          <div className="flex items-center gap-2">
            <Building className="h-4.5 w-4.5 text-[#c5a059]" />
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Horizon Invoice Manager</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#c5a059] hover:bg-[#d6b26b] text-[#080808] rounded text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors text-white/40 hover:text-white cursor-pointer">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="p-8 space-y-8 bg-[#0a0a0a] text-white print:bg-white print:text-black" id="printable-invoice">
          {/* Header branding */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 print:border-zinc-200 pb-6">
            <div>
              <h1 className="text-2xl font-serif tracking-wider text-[#c5a059] print:text-black">GRAND HORIZON</h1>
              <p className="text-xs text-white/40 print:text-zinc-500 mt-1 font-light">100 Luxury Boulevard, Suite 500, San Francisco, CA</p>
              <p className="text-xs text-white/40 print:text-zinc-500 font-light">concierge@grandhorizon.com | +1 (555) 019-2834</p>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-[10px] font-mono text-white/40 print:text-zinc-400 uppercase tracking-widest font-semibold">Lodging Invoice</div>
              <div className="text-sm font-mono text-[#c5a059] print:text-zinc-700 font-medium mt-1 uppercase">{booking.id.toUpperCase()}</div>
              <div className="text-xs text-white/40 print:text-zinc-500 mt-0.5 font-light">Issued: {new Date(booking.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          {/* Client and payment details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div>
              <h3 className="text-[#c5a059] print:text-zinc-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-2 font-mono">Billed To</h3>
              <p className="font-semibold text-white print:text-zinc-850 text-sm">{booking.customerName}</p>
              <p className="text-white/60 print:text-zinc-600 mt-0.5 font-light">{booking.customerEmail}</p>
              <p className="text-white/40 print:text-zinc-500 text-[10px] font-mono mt-1">REF: {booking.id}</p>
            </div>
            <div>
              <h3 className="text-[#c5a059] print:text-zinc-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-2 font-mono">Suite Accommodation</h3>
              <p className="font-semibold text-white print:text-zinc-850 text-sm">Room {booking.roomNumber} ({booking.roomType})</p>
              <p className="text-white/60 print:text-zinc-600 mt-0.5 font-light">Check-In: {booking.checkInDate}</p>
              <p className="text-white/60 print:text-zinc-600 font-light">Check-Out: {booking.checkOutDate}</p>
              <p className="text-white/40 print:text-zinc-500 text-[10px] font-mono mt-1">Nights: {nights} | Guests: {booking.numberOfGuests}</p>
            </div>
          </div>

          {/* Line items table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 print:border-zinc-200 text-white/40 print:text-zinc-400 font-mono uppercase tracking-wider">
                  <th className="py-3">Description</th>
                  <th className="py-3 text-right">Rate</th>
                  <th className="py-3 text-right">Qty</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 print:divide-zinc-100 text-white/80 print:text-zinc-700">
                <tr>
                  <td className="py-4 pr-4">
                    <span className="font-medium text-white print:text-zinc-800">Accommodation Fee</span>
                    <span className="block text-[11px] text-white/40 print:text-zinc-500 mt-0.5 font-light">Room {booking.roomNumber} - {booking.roomType} Suite</span>
                  </td>
                  <td className="py-4 text-right font-mono">${Math.round(booking.totalPrice / nights)}/night</td>
                  <td className="py-4 text-right font-mono">{nights} Nights</td>
                  <td className="py-4 text-right font-mono font-medium text-[#c5a059] print:text-zinc-800">${booking.totalPrice}</td>
                </tr>
                <tr>
                  <td className="py-4 pr-4">
                    <span className="font-medium text-white print:text-zinc-800">Elite Hospitality Package</span>
                    <span className="block text-[11px] text-white/40 print:text-zinc-500 mt-0.5 font-light">High-speed gigabit Wi-Fi, wellness gym & pool access</span>
                  </td>
                  <td className="py-4 text-right font-mono">$0/night</td>
                  <td className="py-4 text-right font-mono">{nights}</td>
                  <td className="py-4 text-right font-mono font-medium text-[#c5a059] print:text-zinc-800">$0.00</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Calculations footer */}
          <div className="flex justify-end border-t border-white/5 print:border-zinc-200 pt-6">
            <div className="w-full max-w-xs space-y-3 text-xs">
              <div className="flex justify-between text-white/60 print:text-zinc-600">
                <span>Subtotal</span>
                <span className="font-mono">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white/60 print:text-zinc-600">
                <span>Luxury & Lodging Tax (12%)</span>
                <span className="font-mono">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white print:text-zinc-900 font-serif text-sm border-t border-white/5 print:border-zinc-100 pt-3">
                <span className="text-white/40">Total Amount Due</span>
                <span className="font-mono text-[#c5a059] font-bold text-base">${grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Payment receipt status */}
          <div className="border-t border-white/5 print:border-zinc-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 bg-[#c5a059]/10 border border-[#c5a059]/20 px-4 py-2 rounded">
              <CheckCircle className="h-4 w-4 text-[#c5a059]" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#c5a059]">
                {booking.paymentStatus === 'Paid' ? 'Receipt Paid in Full' : 'Payment Outstanding'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-white/30 print:text-zinc-400 text-xs font-mono">
              <CreditCard className="h-4 w-4 text-[#c5a059]" />
              <span>Status: {booking.bookingStatus.toUpperCase()}</span>
            </div>
          </div>

          <div className="text-center text-white/20 print:text-zinc-400 text-[10px] mt-8 pt-4 border-t border-dashed border-white/10 print:border-zinc-200 font-light">
            Thank you for selecting Grand Horizon Hotel. We look forward to your arrival!
          </div>
        </div>
      </div>
    </div>
  );
};
