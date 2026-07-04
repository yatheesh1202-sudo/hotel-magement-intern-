import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Award, ShieldCheck, Heart, ArrowRight, Bed, Users } from 'lucide-react';
import { motion } from 'motion/react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [type, setType] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (checkIn) queryParams.append('checkIn', checkIn);
    if (checkOut) queryParams.append('checkOut', checkOut);
    if (type) queryParams.append('type', type);
    navigate(`/rooms?${queryParams.toString()}`);
  };

  const featuredRooms = [
    {
      title: 'Deluxe Suite',
      price: 245,
      capacity: 3,
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=600',
      description: 'An elegant suite offering beautiful ocean vistas, relaxing lounging zone, and state-of-the-art room controls.',
      link: '/rooms'
    },
    {
      title: 'Executive Suite',
      price: 395,
      capacity: 4,
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=600',
      description: 'Our executive tier room built with premium business travel and luxury leisure in mind. Features a separate layout.',
      link: '/rooms'
    },
    {
      title: 'President Suite',
      price: 799,
      capacity: 6,
      image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=600',
      description: 'The pinnacle of luxury. Unmatched space, butler service, private pool, and majestic skyline lookouts.',
      link: '/rooms'
    }
  ];

  return (
    <div className="space-y-24 pb-24 bg-[#080808] text-white">
      {/* Hero Banner Section */}
      <div 
        className="relative min-h-[650px] flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'linear-gradient(rgba(8, 8, 8, 0.6), rgba(8, 8, 8, 0.9)), url("https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1600")' }}
      >
        <div className="relative max-w-5xl mx-auto px-4 text-center text-white space-y-8 pt-12">
          <motion.p 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs uppercase tracking-[0.3em] font-mono text-[#c5a059] font-semibold"
          >
            A Sanctuary of Swiss Elegance & Comfort
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-7xl font-serif tracking-wide leading-tight text-white"
          >
            Experience Sovereign Hospitality <br />
            <span className="text-[#c5a059] italic font-light font-serif">At The Grand Horizon</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/60 max-w-2xl mx-auto text-sm sm:text-base font-light leading-relaxed"
          >
            Discover masterfully appointed suites, 24/7 personalized butler services, and scenic alpine views tailored for discerning travelers and modern executives.
          </motion.p>

          {/* Booking Bar Widget */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="max-w-4xl mx-auto mt-12 bg-[#0a0a0a]/90 backdrop-blur-md p-6 rounded border border-white/10 text-white text-left shadow-2xl print:hidden"
          >
            <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-4 gap-6 items-end">
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Check-In</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Check-Out</label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Suite Category</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all"
                >
                  <option value="">All Suites</option>
                  <option value="Single">Single Room</option>
                  <option value="Double">Double Room</option>
                  <option value="Deluxe Suite">Deluxe Suite</option>
                  <option value="Executive Suite">Executive Suite</option>
                  <option value="President Suite">President Suite</option>
                </select>
              </div>
              <div>
                <button
                  type="submit"
                  className="w-full bg-[#c5a059] text-[#080808] rounded py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#d6b26b] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#c5a059]/10"
                >
                  <Search className="h-4 w-4 stroke-[2]" />
                  Check Availability
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Core Values / Why Choose Us */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase font-mono text-[#c5a059] tracking-[0.25em] font-semibold block">Sovereign Amenities</span>
          <h2 className="text-3xl md:text-4xl font-serif tracking-wide text-white">Elevated Luxury Tailored to Perfection</h2>
          <p className="text-sm text-white/40 font-light leading-relaxed">
            Every room integrates exquisite bespoke layouts, microclimatic automated comfort systems, and uncompromising concierge care.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-[#0a0a0a] border border-white/5 rounded hover:border-white/10 transition-all text-center space-y-6">
            <div className="mx-auto h-14 w-14 bg-white/5 rounded flex items-center justify-center text-[#c5a059] border border-white/5">
              <Award className="h-6 w-6 stroke-[1.2]" />
            </div>
            <h3 className="text-lg font-serif tracking-wider text-white">Michelin-Starred Gastronomy</h3>
            <p className="text-xs text-white/40 leading-relaxed font-light">
              Savor masterpiece signature plates crafted by our legendary head chefs at our rooftop Skyline Dining Salon.
            </p>
          </div>

          <div className="p-8 bg-[#0a0a0a] border border-white/5 rounded hover:border-white/10 transition-all text-center space-y-6">
            <div className="mx-auto h-14 w-14 bg-white/5 rounded flex items-center justify-center text-[#c5a059] border border-white/5">
              <ShieldCheck className="h-6 w-6 stroke-[1.2]" />
            </div>
            <h3 className="text-lg font-serif tracking-wider text-white">Privacy & Absolute Security</h3>
            <p className="text-xs text-white/40 leading-relaxed font-light">
              Protected by military-grade encryption, secure private access terminals, and high-security room entrances.
            </p>
          </div>

          <div className="p-8 bg-[#0a0a0a] border border-white/5 rounded hover:border-white/10 transition-all text-center space-y-6">
            <div className="mx-auto h-14 w-14 bg-white/5 rounded flex items-center justify-center text-[#c5a059] border border-white/5">
              <Heart className="h-6 w-6 stroke-[1.2]" />
            </div>
            <h3 className="text-lg font-serif tracking-wider text-white font-medium">Bespoke Wellness Spa</h3>
            <p className="text-xs text-white/40 leading-relaxed font-light">
              Unwind in our state-of-the-art panoramic therapeutic springs, high-tech cryogenic chambers, and VIP massage salons.
            </p>
          </div>
        </div>
      </div>

      {/* Featured Suites */}
      <div className="bg-[#0a0a0a] py-24 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
            <div>
              <span className="text-xs uppercase font-mono text-[#c5a059] tracking-[0.25em] font-semibold block mb-3">Curated Living Spaces</span>
              <h2 className="text-3xl md:text-4xl font-serif text-white tracking-wide">Signature Guest Suites</h2>
            </div>
            <button
              onClick={() => navigate('/rooms')}
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#c5a059] hover:text-white transition-colors group cursor-pointer"
            >
              View All Suites
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredRooms.map((room) => (
              <div key={room.title} className="bg-[#080808] rounded overflow-hidden border border-white/5 group flex flex-col hover:border-white/15 transition-all">
                <div className="h-64 relative overflow-hidden bg-black/40">
                  <img 
                    src={room.image} 
                    alt={room.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 bg-[#0a0a0a]/90 backdrop-blur-md text-[#c5a059] font-mono text-xs font-bold px-3 py-1.5 rounded border border-white/10">
                    ${room.price}/night
                  </div>
                </div>
                <div className="p-8 flex-grow flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-xl font-serif tracking-wide text-white">{room.title}</h3>
                    <p className="text-xs text-white/40 leading-relaxed font-light">{room.description}</p>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-mono text-white/30 border-t border-white/5 pt-5 uppercase tracking-wider">
                    <span className="flex items-center gap-1.5"><Bed className="h-3.5 w-3.5 text-[#c5a059]" /> Executive Class</span>
                    <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-[#c5a059]" /> Max Guests: {room.capacity}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Guest reviews / trust */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#0a0a0a] to-[#121212] border border-white/5 rounded p-8 md:p-14 flex flex-col md:flex-row justify-between items-center gap-12 shadow-2xl">
          <div className="space-y-4 max-w-xl text-left">
            <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-[#c5a059]">Assistance & Requests</span>
            <h3 className="text-2xl md:text-3xl font-serif tracking-wide text-white">Need Customized Accommodations?</h3>
            <p className="text-xs text-white/40 leading-relaxed font-light">
              We offer bespoke arrangements, exclusive heli-transport, private boardrooms, and custom gourmet hosting. Contact our master butler services or reception deck.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto print:hidden">
            <button
              onClick={() => navigate('/about')}
              className="bg-[#c5a059] text-[#080808] px-6 py-3 rounded text-xs font-bold uppercase tracking-widest hover:bg-[#d6b26b] transition-all cursor-pointer whitespace-nowrap"
            >
              Contact Reception
            </button>
            <button
              onClick={() => navigate('/rooms')}
              className="border border-white/10 hover:border-[#c5a059]/40 px-6 py-3 rounded text-xs font-bold uppercase tracking-widest text-white/80 hover:text-white transition-all cursor-pointer whitespace-nowrap bg-white/5"
            >
              Browse Suites
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
