import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LayoutDashboard, BedDouble, Users, UserCheck, DollarSign, Plus, Edit2, Trash2, Key, Check, ShieldAlert, CheckCircle, TrendingUp, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Room {
  id: string;
  roomNumber: string;
  roomType: string;
  floor: number;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  roomStatus: 'Available' | 'Occupied' | 'Reserved' | 'Maintenance';
}

interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: string;
  contactNumber?: string;
}

interface StaffMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'receptionist' | 'admin';
  salary: number;
  shift: 'Morning' | 'Evening' | 'Night';
  status: 'Active' | 'Inactive';
}

interface Booking {
  id: string;
  customerName: string;
  roomNumber: string;
  totalPrice: number;
  bookingStatus: string;
  createdAt: string;
}

export const AdminDashboard: React.FC = () => {
  const { user: currentUser } = useAuth();

  // Selected tab
  const [activeTab, setActiveTab] = useState<'metrics' | 'rooms' | 'users' | 'staff'>('metrics');

  const [stats, setStats] = useState<any>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [revenueChart, setRevenueChart] = useState<{ month: string; revenue: number }[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Modals states
  const [roomFormOpen, setRoomFormOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomNumber, setRoomNumber] = useState('');
  const [roomType, setRoomType] = useState('Single');
  const [floor, setFloor] = useState('1');
  const [price, setPrice] = useState('100');
  const [capacity, setCapacity] = useState('2');
  const [roomStatus, setRoomStatus] = useState<'Available' | 'Occupied' | 'Reserved' | 'Maintenance'>('Available');
  const [amenitiesText, setAmenitiesText] = useState('WiFi, AC, TV');

  const [staffFormOpen, setStaffFormOpen] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffSalary, setStaffSalary] = useState('3000');
  const [staffShift, setStaffShift] = useState<'Morning' | 'Evening' | 'Night'>('Morning');
  const [staffStatus, setStaffStatus] = useState<'Active' | 'Inactive'>('Active');
  const [staffRole, setStaffRole] = useState<'admin' | 'receptionist'>('receptionist');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const dbRes = await axios.get('/api/admin/dashboard');
      setStats(dbRes.data.stats);
      setRecentBookings(dbRes.data.recentBookings);
      setRevenueChart(dbRes.data.revenueByMonth);

      const rRes = await axios.get('/api/rooms');
      setRooms(rRes.data);

      const uRes = await axios.get('/api/admin/users');
      setUsers(uRes.data);

      const sRes = await axios.get('/api/admin/staff');
      setStaff(sRes.data);
    } catch (err) {
      setError('Could not fetch administrator analytics. Verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        roomNumber,
        roomType,
        floor: parseInt(floor),
        pricePerNight: parseFloat(price),
        capacity: parseInt(capacity),
        roomStatus,
        amenities: amenitiesText.split(',').map(s => s.trim()).filter(Boolean)
      };

      if (editingRoomId) {
        await axios.put(`/api/rooms/${editingRoomId}`, payload);
        setSuccess('Room details updated successfully.');
      } else {
        await axios.post('/api/rooms', payload);
        setSuccess('New room registered successfully.');
      }

      setRoomFormOpen(false);
      resetRoomForm();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Room modification failed.');
    }
  };

  const resetRoomForm = () => {
    setEditingRoomId(null);
    setRoomNumber('');
    setRoomType('Single');
    setFloor('1');
    setPrice('100');
    setCapacity('2');
    setRoomStatus('Available');
    setAmenitiesText('WiFi, AC, TV');
  };

  const handleEditRoom = (room: Room) => {
    setEditingRoomId(room.id);
    setRoomNumber(room.roomNumber);
    setRoomType(room.roomType);
    setFloor(room.floor.toString());
    setPrice(room.pricePerNight.toString());
    setCapacity(room.capacity.toString());
    setRoomStatus(room.roomStatus);
    setAmenitiesText(room.amenities.join(', '));
    setRoomFormOpen(true);
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!window.confirm('Delete this room permanently?')) return;
    try {
      await axios.delete(`/api/rooms/${roomId}`);
      setSuccess('Room deleted successfully.');
      loadData();
    } catch (err) {
      setError('Could not delete room record.');
    }
  };

  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: staffName,
        email: staffEmail,
        password: staffPassword,
        salary: parseFloat(staffSalary),
        shift: staffShift,
        status: staffStatus,
        role: staffRole
      };

      await axios.post('/api/admin/staff', payload);
      setSuccess('Staff profile and login account created successfully.');
      setStaffFormOpen(false);
      resetStaffForm();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Staff creation failed.');
    }
  };

  const resetStaffForm = () => {
    setStaffName('');
    setStaffEmail('');
    setStaffPassword('');
    setStaffSalary('3000');
    setStaffShift('Morning');
    setStaffStatus('Active');
    setStaffRole('receptionist');
  };

  const handleDeleteStaff = async (staffId: string) => {
    if (!window.confirm('Remove this staff member? This also removes their login credentials.')) return;
    try {
      await axios.delete(`/api/admin/staff/${staffId}`);
      setSuccess('Staff member deleted successfully.');
      loadData();
    } catch (err) {
      setError('Could not delete staff member.');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Delete this customer account permanently?')) return;
    try {
      await axios.delete(`/api/admin/users/${userId}`);
      setSuccess('Customer account deleted successfully.');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Could not delete user account.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto my-16 p-12 text-center text-white">
        <p className="text-white/40 animate-pulse font-light">Connecting to Admin Command Station...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 bg-[#080808] text-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a059] font-semibold block mb-2">Command Console</span>
          <h1 className="text-3xl md:text-5xl font-serif text-white tracking-wide font-normal flex items-center gap-3">
            <LayoutDashboard className="h-7 w-7 text-[#c5a059] stroke-[1.5]" /> Executive Dashboard
          </h1>
          <p className="text-xs text-white/40 font-light mt-2">Oversee full hotel state configurations, track monthly revenue lines, and manage authorized staff members.</p>
        </div>
      </div>

      {/* Global Toast Alerts */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded text-emerald-400 text-xs flex items-center gap-2.5 font-light">
          <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs flex items-center gap-2.5 font-light">
          <ShieldAlert className="h-4.5 w-4.5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Quick metrics deck */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 font-mono text-center">
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl">
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1.5">Total Suites</h4>
            <span className="text-xl font-semibold text-white">{stats.totalRooms} Rooms</span>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl">
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1.5">Occupancy Rate</h4>
            <span className="text-xl font-semibold text-white">{stats.occupancyRate}%</span>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl">
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1.5">Total Revenue</h4>
            <span className="text-xl font-semibold text-[#c5a059]">${stats.totalRevenue}</span>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-xl">
            <h4 className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1.5">Maintenance</h4>
            <span className="text-xl font-semibold text-white/60">{stats.maintenanceRooms} Offline</span>
          </div>
        </div>
      )}

      {/* Sub-panels navigation tabs */}
      <div className="flex border-b border-white/5 space-x-8 text-xs font-mono uppercase tracking-widest font-bold">
        <button
          onClick={() => setActiveTab('metrics')}
          className={`pb-4 border-b-2 px-1 transition-all cursor-pointer ${
            activeTab === 'metrics' ? 'border-[#c5a059] text-white' : 'border-transparent text-white/40 hover:text-white/60'
          }`}
        >
          Metrics & Revenue
        </button>
        <button
          onClick={() => setActiveTab('rooms')}
          className={`pb-4 border-b-2 px-1 transition-all cursor-pointer ${
            activeTab === 'rooms' ? 'border-[#c5a059] text-white' : 'border-transparent text-white/40 hover:text-white/60'
          }`}
        >
          Manage Suites
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-4 border-b-2 px-1 transition-all cursor-pointer ${
            activeTab === 'users' ? 'border-[#c5a059] text-white' : 'border-transparent text-white/40 hover:text-white/60'
          }`}
        >
          Customer Accounts
        </button>
        <button
          onClick={() => setActiveTab('staff')}
          className={`pb-4 border-b-2 px-1 transition-all cursor-pointer ${
            activeTab === 'staff' ? 'border-[#c5a059] text-white' : 'border-transparent text-white/40 hover:text-white/60'
          }`}
        >
          Manage Staff
        </button>
      </div>

      {/* 1. METRICS & REVENUE TAB */}
      {activeTab === 'metrics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Revenue chart / bar grid */}
          <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-white/5">
              <h3 className="font-serif text-[#c5a059] text-base tracking-wide flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5" /> Monthly Revenue Ledger
              </h3>
              <span className="text-[9px] text-white/30 font-mono uppercase tracking-widest">Aggregated logs</span>
            </div>

            <div className="h-64 flex items-end gap-4 sm:gap-8 justify-around pt-8">
              {revenueChart.map((item) => (
                <div key={item.month} className="flex flex-col items-center gap-2 flex-grow max-w-[50px] font-mono">
                  <span className="text-[9px] font-bold text-white/50">${item.revenue}</span>
                  {/* Visual gold bar */}
                  <div 
                    className="w-full bg-[#c5a059] rounded-t hover:bg-[#d6b26b] transition-all cursor-pointer shadow-lg shadow-[#c5a059]/10"
                    style={{ height: `${Math.min(150, Math.max(10, item.revenue / 20))}px` }}
                  />
                  <span className="text-[10px] text-white/60 font-semibold">{item.month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent bookings lists */}
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-5">
            <h3 className="font-serif text-[#c5a059] text-base border-b border-white/5 pb-3">Recent Reservations</h3>
            <div className="divide-y divide-white/5">
              {recentBookings.map((b) => (
                <div key={b.id} className="py-4 flex justify-between items-center text-xs">
                  <div className="space-y-0.5">
                    <h4 className="font-serif text-white font-medium">{b.customerName}</h4>
                    <p className="text-white/40 font-mono text-[9px] uppercase tracking-widest">Room {b.roomNumber} • {new Date(b.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="font-mono font-bold text-[#c5a059]">${b.totalPrice}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. MANAGE ROOMS TAB */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center pb-3 border-b border-white/5">
            <h3 className="font-serif text-white text-lg">Hotel Suite Inventory</h3>
            <button
              onClick={() => { resetRoomForm(); setRoomFormOpen(true); }}
              className="bg-[#c5a059] text-[#080808] hover:bg-[#d6b26b] font-bold text-[10px] font-mono uppercase tracking-widest px-4 py-2.5 rounded flex items-center gap-1.5 cursor-pointer shadow-lg shadow-[#c5a059]/10"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" /> Register Suite
            </button>
          </div>

          {/* Room register form overlay */}
          {roomFormOpen && (
            <div className="bg-[#0a0a0a] border border-[#c5a059]/20 rounded p-6 space-y-6 shadow-2xl">
              <h4 className="font-serif text-[#c5a059] text-base">{editingRoomId ? 'Modify Suite Specifications' : 'Register New Suite'}</h4>
              <form onSubmit={handleRoomSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-6 items-end">
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Room Number</label>
                  <input
                    type="text"
                    required
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                    placeholder="101"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Suite Category</label>
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                  >
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Deluxe Suite">Deluxe Suite</option>
                    <option value="Executive Suite">Executive Suite</option>
                    <option value="President Suite">President Suite</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Floor Location</label>
                  <input
                    type="number"
                    required
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Price per Night ($)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Capacity (Guests)</label>
                  <input
                    type="number"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Amenities (comma-split)</label>
                  <input
                    type="text"
                    value={amenitiesText}
                    onChange={(e) => setAmenitiesText(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Room Status</label>
                  <select
                    value={roomStatus}
                    onChange={(e) => setRoomStatus(e.target.value as any)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                  >
                    <option value="Available">Available</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="flex gap-2 font-mono text-[9px] uppercase tracking-wider font-bold">
                  <button
                    type="submit"
                    className="flex-1 bg-[#c5a059] text-[#080808] hover:bg-[#d6b26b] rounded py-2 cursor-pointer shadow-md"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoomFormOpen(false)}
                    className="flex-1 border border-white/10 hover:bg-white/5 text-white/70 rounded py-2 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Rooms Grid list */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <div key={room.id} className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-4 flex flex-col justify-between hover:border-white/10 transition-colors">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest block">Floor {room.floor} Suite</span>
                      <h4 className="font-serif text-lg text-white mt-1">Suite {room.roomNumber}</h4>
                    </div>
                    <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                      room.roomStatus === 'Available' ? 'bg-[#c5a059]/10 text-[#c5a059] border-[#c5a059]/20' :
                      room.roomStatus === 'Maintenance' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-white/5 text-white/60 border-white/10'
                    }`}>
                      {room.roomStatus}
                    </span>
                  </div>
                  <p className="text-xs text-white/50 font-light font-sans">Category: {room.roomType} • Capacity: {room.capacity} Guests</p>
                  <p className="text-xs text-[#c5a059] font-bold font-mono">Cost: ${room.pricePerNight}/night</p>
                </div>

                <div className="flex gap-2 border-t border-white/5 pt-4 text-[9px] font-mono uppercase tracking-wider font-bold">
                  <button
                    onClick={() => handleEditRoom(room)}
                    className="flex-1 border border-white/10 hover:bg-white/5 text-white/70 py-2 rounded flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5 text-[#c5a059]" /> Edit
                  </button>
                  <button
                    onClick={() => handleDeleteRoom(room.id)}
                    className="flex-1 border border-red-500/10 hover:bg-red-500/5 text-red-400 py-2 rounded flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. MANAGE USERS TAB */}
      {activeTab === 'users' && (
        <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl space-y-5">
          <h3 className="font-serif text-[#c5a059] text-base border-b border-white/5 pb-3">Registered Customer Accounts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-white/40 font-mono uppercase tracking-wider text-[10px]">
                  <th className="py-3">Name</th>
                  <th className="py-3">Email Address</th>
                  <th className="py-3">Authorized Role</th>
                  <th className="py-3">Phone Number</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/70">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-4 font-serif text-sm text-white">{u.name}</td>
                    <td className="py-4 font-mono text-[11px] text-white/50">{u.email}</td>
                    <td className="py-4 uppercase tracking-widest font-mono text-[9px]">
                      <span className={`px-2 py-0.5 rounded border ${
                        u.role === 'admin' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                        u.role === 'receptionist' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-[#c5a059]/10 text-[#c5a059] border-[#c5a059]/20'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-4 font-light">{u.contactNumber || 'N/A'}</td>
                    <td className="py-4 text-right">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="text-red-400 hover:bg-red-500/10 p-1.5 rounded border border-transparent hover:border-red-500/20 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. MANAGE STAFF TAB */}
      {activeTab === 'staff' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center pb-3 border-b border-white/5">
            <h3 className="font-serif text-white text-lg">Active Staff Directory</h3>
            <button
              onClick={() => { resetStaffForm(); setStaffFormOpen(true); }}
              className="bg-[#c5a059] text-[#080808] hover:bg-[#d6b26b] font-bold text-[10px] font-mono uppercase tracking-widest px-4 py-2.5 rounded flex items-center gap-1.5 cursor-pointer shadow-lg shadow-[#c5a059]/10"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" /> Add Staff Member
            </button>
          </div>

          {/* Add Staff form overlay */}
          {staffFormOpen && (
            <div className="bg-[#0a0a0a] border border-[#c5a059]/20 rounded p-6 space-y-6 shadow-2xl">
              <h4 className="font-serif text-[#c5a059] text-base">Add Staff Credentials</h4>
              <form onSubmit={handleStaffSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-6 items-end">
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Full Name</label>
                  <input
                    type="text"
                    required
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                    placeholder="James Carter"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Login Email</label>
                  <input
                    type="email"
                    required
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                    placeholder="james@hotel.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Set Password</label>
                  <input
                    type="password"
                    required
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Shift Selection</label>
                  <select
                    value={staffShift}
                    onChange={(e) => setStaffShift(e.target.value as any)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">Salary ($/mo)</label>
                  <input
                    type="number"
                    required
                    value={staffSalary}
                    onChange={(e) => setStaffSalary(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em] mb-2 font-mono">System Role</label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as any)}
                    className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#c5a059]"
                  >
                    <option value="receptionist">Receptionist (Staff)</option>
                    <option value="admin">Administrator (Admin)</option>
                  </select>
                </div>
                <div className="flex gap-2 sm:col-span-2 font-mono text-[9px] uppercase tracking-wider font-bold">
                  <button
                    type="submit"
                    className="flex-grow bg-[#c5a059] text-[#080808] hover:bg-[#d6b26b] rounded py-2.5 cursor-pointer shadow-md"
                  >
                    Register
                  </button>
                  <button
                    type="button"
                    onClick={() => setStaffFormOpen(false)}
                    className="flex-grow border border-white/10 hover:bg-white/5 text-white/70 rounded py-2.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Staff members checklist table */}
          <div className="bg-[#0a0a0a] border border-white/5 rounded p-6 shadow-2xl overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-white/40 font-mono uppercase tracking-wider text-[10px]">
                  <th className="py-3">Staff Name</th>
                  <th className="py-3">Email Address</th>
                  <th className="py-3">Shift</th>
                  <th className="py-3">Monthly Salary</th>
                  <th className="py-3">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/70">
                {staff.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-4 font-serif text-sm text-white">{s.name}</td>
                    <td className="py-4 font-mono text-[11px] text-white/50">{s.email}</td>
                    <td className="py-4 font-light">{s.shift} Shift</td>
                    <td className="py-4 font-mono font-semibold text-[#c5a059]">${s.salary}</td>
                    <td className="py-4 font-mono text-[9px] uppercase tracking-wider">
                      <span className={`px-2 py-0.5 rounded border ${
                        s.status === 'Active' ? 'bg-[#c5a059]/10 text-[#c5a059] border-[#c5a059]/20' : 'bg-white/5 text-white/40 border-white/10'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      {s.email !== currentUser?.email && (
                        <button
                          onClick={() => handleDeleteStaff(s.id)}
                          className="text-red-400 hover:bg-red-500/10 p-1.5 rounded border border-transparent hover:border-red-500/20 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
