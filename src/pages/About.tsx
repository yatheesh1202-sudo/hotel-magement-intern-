import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';

export const About: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.message) {
      setSubmitted(true);
      setTimeout(() => {
        setFormData({ name: '', email: '', subject: '', message: '' });
        setSubmitted(false);
      }, 3000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-24 bg-[#080808] text-white">
      {/* Introduction Hero */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold block">Grand Horizon Resort & Spa</span>
        <h1 className="text-4xl sm:text-6xl font-serif text-white tracking-wide">Our Heritage & Service</h1>
        <p className="text-sm text-white/50 leading-relaxed font-light">
          Founded in 2012, Grand Horizon provides sublime travel accommodations, high-tech custom rooms, 
          and exquisite Swiss service models to ensure a transcendent experience for business leaders and modern families.
        </p>
      </div>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <h2 className="text-3xl font-serif text-[#c5a059] tracking-wide">Our Dedicated Mission</h2>
          <p className="text-sm text-white/50 leading-relaxed font-light">
            We aim to create an unmatched home-away-from-home experience by maintaining pristine, comfortable, and elegant environments. 
            All staff members receive continuous training in top-tier European concierge guidelines to fulfill guest wishes seamlessly.
          </p>
          <div className="space-y-5 pt-4">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="h-5 w-5 text-[#c5a059] mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-white tracking-wide">24/7 Royal Concierge Deck</h4>
                <p className="text-xs text-white/40 font-light mt-0.5">Concierge answers are always a call away, any time of day or night.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <CheckCircle2 className="h-5 w-5 text-[#c5a059] mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-white tracking-wide font-medium">Bespoke Sustainable Amenity Kits</h4>
                <p className="text-xs text-white/40 font-light mt-0.5 font-light">Eco-conscious organic bathroom items, microclimate water recycling, and carbon offset credentials.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="h-[380px] rounded overflow-hidden bg-white/5 shadow-2xl border border-white/5 relative">
          <img 
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800" 
            alt="Hotel Interior" 
            className="w-full h-full object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-700"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
        </div>
      </div>

      {/* Contact & Map Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Contact info list */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded p-8 text-white space-y-8 md:col-span-1 shadow-xl">
          <div>
            <h3 className="text-lg font-serif tracking-wider text-[#c5a059]">Contact Details</h3>
            <p className="text-white/40 text-xs mt-1 font-light">Get in touch with our booking desk.</p>
          </div>
          <div className="space-y-5 text-xs text-white/60 font-mono">
            <div className="flex items-center gap-3.5">
              <Phone className="h-4 w-4 text-[#c5a059] shrink-0" />
              <span>+1 (555) 019-2834</span>
            </div>
            <div className="flex items-center gap-3.5">
              <Mail className="h-4 w-4 text-[#c5a059] shrink-0" />
              <span className="truncate">concierge@grandhorizon.com</span>
            </div>
            <div className="flex items-start gap-3.5">
              <MapPin className="h-4 w-4 text-[#c5a059] shrink-0 mt-0.5" />
              <span className="font-sans leading-relaxed text-white/60">100 Luxury Boulevard, Suite 500, San Francisco, CA</span>
            </div>
            <div className="flex items-center gap-3.5">
              <Clock className="h-4 w-4 text-[#c5a059] shrink-0" />
              <span className="font-sans text-white/60">Check-in: 3:00 PM | Check-out: 12:00 PM</span>
            </div>
          </div>
          <div className="border-t border-white/5 pt-6 space-y-2">
            <h4 className="text-[10px] font-mono font-semibold uppercase tracking-[0.2em] text-[#c5a059]">Transit Guide</h4>
            <p className="text-xs text-white/40 leading-relaxed font-light">
              We are situated 15 minutes away from SFO Airport. Private limousine shuttle collections are available by checking the appropriate box during room registration.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-[#0a0a0a] rounded border border-white/5 p-8 md:col-span-2 space-y-8 shadow-xl">
          <div>
            <h3 className="text-lg font-serif tracking-wider text-[#c5a059]">Send an Inquiry</h3>
            <p className="text-white/40 text-xs mt-1 font-light">Our concierge desk will respond within 2 hours.</p>
          </div>

          {submitted ? (
            <div className="p-6 bg-[#c5a059]/10 border border-[#c5a059]/20 rounded text-[#c5a059] flex items-center gap-4">
              <CheckCircle2 className="h-6 w-6 text-[#c5a059] shrink-0" />
              <div>
                <h4 className="font-semibold text-sm">Message Received</h4>
                <p className="text-xs text-white/60 mt-1 font-light">Thank you. One of our booking receptionists will contact you shortly.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all"
                    placeholder="john@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Subject</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all"
                  placeholder="Booking Inquiry, Event Booking, etc."
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Message Description</label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all resize-none font-light"
                  placeholder="How can we assist you with your travel bookings?"
                />
              </div>
              <button
                type="submit"
                className="bg-[#c5a059] text-[#080808] font-bold text-xs uppercase tracking-widest px-6 py-3 rounded hover:bg-[#d6b26b] transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-[#c5a059]/10"
              >
                <Send className="h-4 w-4 stroke-[2]" />
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
