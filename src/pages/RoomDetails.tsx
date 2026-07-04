import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bed, Users, ShieldAlert, Wifi, Tv, Coffee, Wind, Compass, Sparkles, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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

export const RoomDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await axios.get(`/api/rooms/${id}`);
        setRoom(res.data);
      } catch (err) {
        setError('Room details could not be retrieved.');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-12 text-center animate-pulse">
        <div className="h-96 bg-white/5 rounded" />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="max-w-xl mx-auto my-16 text-center p-8 border border-white/10 rounded bg-[#0a0a0a] space-y-4">
        <span className="text-3xl">⚠️</span>
        <h3 className="text-lg font-serif text-[#c5a059]">Suite Not Found</h3>
        <p className="text-xs text-white/40">{error || 'The requested room details do not exist.'}</p>
        <button onClick={() => navigate('/rooms')} className="bg-[#c5a059] text-[#080808] rounded px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-[#d6b26b]">
          Return to Suites
        </button>
      </div>
    );
  }

  // Map icons to popular amenities
  const getAmenityIcon = (amenityName: string) => {
    const name = amenityName.toLowerCase();
    if (name.includes('wifi')) return <Wifi className="h-4 w-4 text-[#c5a059]" />;
    if (name.includes('tv') || name.includes('smart')) return <Tv className="h-4 w-4 text-[#c5a059]" />;
    if (name.includes('coffee') || name.includes('espresso')) return <Coffee className="h-4 w-4 text-[#c5a059]" />;
    if (name.includes('air') || name.includes('ac')) return <Wind className="h-4 w-4 text-[#c5a059]" />;
    if (name.includes('view')) return <Compass className="h-4 w-4 text-[#c5a059]" />;
    return <Sparkles className="h-4 w-4 text-[#c5a059]" />;
  };

  const handleBookRedirect = () => {
    if (!user) {
      navigate(`/login?redirect=/rooms/${room.id}`);
    } else {
      navigate(`/rooms/${room.id}/book`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-8 bg-[#080808] text-white">
      {/* Back link */}
      <button
        onClick={() => navigate('/rooms')}
        className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/40 hover:text-[#c5a059] transition-all cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4 stroke-[2.5]" /> Back to Suite Listings
      </button>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {/* Images and Details Section */}
        <div className="md:col-span-2 space-y-8">
          <div className="h-[420px] rounded overflow-hidden bg-black/40 border border-white/5 shadow-2xl relative">
            <img
              src={room.images[0]}
              alt={`Suite ${room.roomNumber}`}
              className="w-full h-full object-cover grayscale-[10%] hover:grayscale-0 transition-all duration-700"
              referrerPolicy="no-referrer"
            />
            {room.roomStatus !== 'Available' && (
              <div className="absolute top-4 left-4 bg-[#0a0a0a]/90 text-white text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded border border-white/10">
                Status: {room.roomStatus}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-6">
              <div>
                <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold">{room.roomType} Suite</span>
                <h1 className="text-3xl md:text-4xl font-serif tracking-wide text-white mt-2">Suite {room.roomNumber}</h1>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono">Lodging Rate</span>
                <p className="text-3xl font-bold text-[#c5a059] mt-1">${room.pricePerNight} <span className="text-xs text-white/40 font-light">/ night</span></p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#c5a059]">Suite Description</h3>
              <p className="text-sm text-white/60 leading-relaxed font-light">{room.description}</p>
            </div>

            {/* Amenities Grid */}
            <div className="space-y-4 pt-6 border-t border-white/5">
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#c5a059]">Included Amenities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {room.amenities.map((amenity, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white/5 border border-white/5 rounded text-xs text-white/80 font-light">
                    {getAmenityIcon(amenity)}
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Sidebar Booking Box */}
        <div className="md:col-span-1">
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-6 sticky top-28">
            <div>
              <h3 className="font-serif text-lg text-[#c5a059] tracking-wide">Reservation</h3>
              <p className="text-[11px] text-white/40 mt-1 font-light">Confirm lodging parameters and book instantly.</p>
            </div>

            <div className="space-y-4 text-xs text-white/60 border-t border-b border-white/5 py-5 font-mono uppercase tracking-wider text-[10px]">
              <div className="flex justify-between items-center">
                <span className="text-white/30">Suite Capacity</span>
                <span className="flex items-center gap-1.5 font-bold text-white"><Users className="h-3.5 w-3.5 text-[#c5a059]" /> Max {room.capacity} Guests</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/30">Floor Location</span>
                <span className="font-bold text-white">Floor {room.floor}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/30">Availability</span>
                <span className={`font-bold uppercase tracking-wider text-[9px] px-2.5 py-1 rounded ${
                  room.roomStatus === 'Available' ? 'bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20' : 'bg-red-500/10 text-red-400 border border-red-500/10'
                }`}>
                  {room.roomStatus}
                </span>
              </div>
            </div>

            {room.roomStatus === 'Maintenance' ? (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs flex gap-2.5">
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <span className="font-light">This suite is currently undergoing maintenance and is offline. Please choose another layout.</span>
              </div>
            ) : (
              <button
                onClick={handleBookRedirect}
                className="w-full bg-[#c5a059] text-[#080808] font-bold text-xs uppercase tracking-widest py-3 rounded hover:bg-[#d6b26b] transition-all flex items-center justify-center cursor-pointer shadow-lg shadow-[#c5a059]/10"
              >
                Book This Suite
              </button>
            )}

            <div className="text-center">
              <span className="text-[9px] text-white/20 font-mono tracking-wider uppercase">Horizon Live Encrypted Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
