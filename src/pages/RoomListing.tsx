import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search, Bed, Users, Filter, X, ArrowUpDown, ShieldCheck } from 'lucide-react';

interface Room {
  id: string;
  roomNumber: string;
  roomType: string;
  floor: number;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  roomStatus: string;
  images: string[];
  description: string;
}

export const RoomListing: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Local filter states
  const [roomType, setRoomType] = useState(searchParams.get('type') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [sortBy, setSortBy] = useState('');

  const fetchRooms = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {};
      if (roomType) params.type = roomType;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (checkIn) params.checkIn = checkIn;
      if (checkOut) params.checkOut = checkOut;

      const res = await axios.get('/api/rooms', { params });
      let loadedRooms = res.data;

      // Local client-side sorting
      if (sortBy === 'price-asc') {
        loadedRooms.sort((a: Room, b: Room) => a.pricePerNight - b.pricePerNight);
      } else if (sortBy === 'price-desc') {
        loadedRooms.sort((a: Room, b: Room) => b.pricePerNight - a.pricePerNight);
      } else if (sortBy === 'capacity') {
        loadedRooms.sort((a: Room, b: Room) => b.capacity - a.capacity);
      }

      setRooms(loadedRooms);
    } catch (err: any) {
      setError('Could not retrieve hotel suites list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [searchParams, sortBy]);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const newParams: any = {};
    if (roomType) newParams.type = roomType;
    if (minPrice) newParams.minPrice = minPrice;
    if (maxPrice) newParams.maxPrice = maxPrice;
    if (checkIn) newParams.checkIn = checkIn;
    if (checkOut) newParams.checkOut = checkOut;
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setRoomType('');
    setMinPrice('');
    setMaxPrice('');
    setCheckIn('');
    setCheckOut('');
    setSortBy('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 bg-[#080808] text-white">
      <div>
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold block mb-2">Prestige Lodgings</span>
        <h1 className="text-3xl md:text-5xl font-serif text-white tracking-wide">Our Luxury Suites</h1>
        <p className="text-xs text-white/40 font-light mt-2">Browse and book premium suites curated with state-of-the-art designs and scenic backdrops.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Panel */}
        <div className="lg:col-span-1 bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl space-y-6 self-start">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <span className="font-bold text-xs uppercase tracking-[0.15em] text-[#c5a059] flex items-center gap-2 font-mono">
              <Filter className="h-4 w-4" /> Filter Suites
            </span>
            <button onClick={handleClearFilters} className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/30 hover:text-[#c5a059] transition-colors cursor-pointer">
              Reset All
            </button>
          </div>

          <form onSubmit={handleApplyFilters} className="space-y-5">
            <div>
              <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Suite Category</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all"
              >
                <option value="">All Suites</option>
                <option value="Single">Single Room</option>
                <option value="Double">Double Room</option>
                <option value="Deluxe Suite">Deluxe Suite</option>
                <option value="Executive Suite">Executive Suite</option>
                <option value="President Suite">President Suite</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Min ($)</label>
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Max ($)</label>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                  placeholder="1000"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <span className="block text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] font-mono">Check In/Out Range</span>
              <div>
                <label className="block text-[9px] text-white/40 font-medium uppercase tracking-[0.15em] mb-1.5 font-mono">Check-In</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] text-white/40 font-medium uppercase tracking-[0.15em] mb-1.5 font-mono">Check-Out</label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#c5a059] text-[#080808] rounded py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#d6b26b] transition-all cursor-pointer shadow-lg shadow-[#c5a059]/5"
            >
              Apply Filter
            </button>
          </form>
        </div>

        {/* Room List Arena */}
        <div className="lg:col-span-3 space-y-6">
          {/* Sorting toolbar */}
          <div className="flex justify-between items-center bg-[#0a0a0a] border border-white/5 rounded px-6 py-4 shadow-md text-xs">
            <span className="text-white/40 font-light">Available listings: <strong className="text-white font-bold font-serif">{rooms.length}</strong> luxurious suites</span>
            <div className="flex items-center gap-2 font-mono">
              <ArrowUpDown className="h-3.5 w-3.5 text-[#c5a059]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none text-white/70 focus:outline-none cursor-pointer text-xs uppercase tracking-wider font-semibold hover:text-[#c5a059]"
              >
                <option value="" className="bg-[#0a0a0a]">Default Sorting</option>
                <option value="price-asc" className="bg-[#0a0a0a]">Price: Low to High</option>
                <option value="price-desc" className="bg-[#0a0a0a]">Price: High to Low</option>
                <option value="capacity" className="bg-[#0a0a0a]">Capacity: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-[#0a0a0a] border border-white/5 rounded h-96 animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-16 bg-[#0a0a0a] border border-white/5 rounded text-white/40 font-light text-sm">{error}</div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-24 bg-[#0a0a0a] border border-white/5 rounded space-y-4">
              <span className="block text-3xl">🔑</span>
              <p className="text-white text-base font-serif tracking-wide">No Suites Match Your Inquiry</p>
              <p className="text-white/40 text-xs font-light max-w-sm mx-auto">Try broadening your pricing scale or search for a different check-in window.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="bg-[#0a0a0a] rounded overflow-hidden border border-white/5 hover:border-white/15 transition-all cursor-pointer group flex flex-col shadow-xl"
                  onClick={() => navigate(`/rooms/${room.id}`)}
                >
                  <div className="h-56 relative overflow-hidden bg-black/40">
                    <img
                      src={room.images[0]}
                      alt={`Room ${room.roomNumber}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 bg-[#0a0a0a]/90 backdrop-blur-md text-[#c5a059] font-mono text-xs font-bold px-3 py-1.5 rounded border border-white/10">
                      ${room.pricePerNight}/night
                    </div>
                    {room.roomStatus !== 'Available' && (
                      <div className={`absolute top-4 left-4 text-white text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded ${
                        room.roomStatus === 'Occupied' ? 'bg-amber-600/80' :
                        room.roomStatus === 'Reserved' ? 'bg-[#c5a059]/80' : 'bg-red-600/80'
                      }`}>
                        {room.roomStatus}
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-grow flex flex-col justify-between space-y-5">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-serif text-lg tracking-wide text-white group-hover:text-[#c5a059] transition-colors">Suite {room.roomNumber}</h3>
                        <span className="text-[10px] font-semibold tracking-wider uppercase text-[#c5a059] bg-white/5 px-2 py-1 rounded border border-white/5 font-mono">
                          {room.roomType}
                        </span>
                      </div>
                      <p className="text-xs text-white/40 line-clamp-2 leading-relaxed font-light">{room.description}</p>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-white/5 text-xs">
                      {/* Amenities snippet */}
                      <div className="flex flex-wrap gap-1.5">
                        {room.amenities.slice(0, 3).map((a, i) => (
                          <span key={i} className="bg-white/5 text-white/60 px-2.5 py-1 rounded text-[10px] border border-white/5 font-light">
                            {a}
                          </span>
                        ))}
                        {room.amenities.length > 3 && (
                          <span className="text-white/30 px-1 py-1 text-[10px] font-mono">+{room.amenities.length - 3}</span>
                        )}
                      </div>

                      <div className="flex justify-between items-center text-white/30 text-[10px] font-mono uppercase tracking-wider">
                        <span className="flex items-center gap-1.5"><Bed className="h-3.5 w-3.5 text-[#c5a059]" /> Floor {room.floor}</span>
                        <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-[#c5a059]" /> Max {room.capacity} Guests</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
