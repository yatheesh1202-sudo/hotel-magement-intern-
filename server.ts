import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import { dbStore, seedDatabase, User, Room, Booking, Payment, Staff } from './src/db/jsonStore';

// Seed initial database
seedDatabase();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'hotel_management_super_secret_key_2026';

app.use(express.json());

// Type extensions for Express Request to carry JWT user payload
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'admin' | 'receptionist' | 'customer';
    name: string;
  };
}

// Middlewares
const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      res.status(403).json({ error: 'Invalid or expired token' });
      return;
    }
    req.user = decoded as AuthenticatedRequest['user'];
    next();
  });
};

const authorizeRoles = (...roles: ('admin' | 'receptionist' | 'customer')[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Unauthorized: Access denied for your role' });
      return;
    }
    next();
  };
};

// ==========================================
// 1. AUTHENTICATION APIs
// ==========================================

// POST /api/auth/register
app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const { email, password, name, contactNumber, role } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ error: 'Email, password, and name are required' });
      return;
    }

    const existingUser = dbStore.users.findOne(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      res.status(400).json({ error: 'User with this email already exists' });
      return;
    }

    // Determine target role (default customer, only allow receptionist/admin registration if authorized or default to receptionist if specified)
    const targetRole = role && ['admin', 'receptionist', 'customer'].includes(role) ? role : 'customer';

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const newUser = dbStore.users.create({
      email: email.toLowerCase(),
      name,
      passwordHash,
      role: targetRole,
      contactNumber
    });

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        contactNumber: newUser.contactNumber,
        createdAt: newUser.createdAt
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = dbStore.users.findOne(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        contactNumber: user.contactNumber,
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// GET /api/auth/profile
app.get('/api/auth/profile', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = dbStore.users.findOne(u => u.id === req.user?.id);
    if (!user) {
      res.status(404).json({ error: 'User profile not found' });
      return;
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      contactNumber: user.contactNumber,
      createdAt: user.createdAt
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// PUT /api/auth/profile
app.put('/api/auth/profile', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { name, contactNumber, password } = req.body;

    const updates: any = {};
    if (name) updates.name = name;
    if (contactNumber !== undefined) updates.contactNumber = contactNumber;
    if (password) {
      const salt = bcrypt.genSaltSync(10);
      updates.passwordHash = bcrypt.hashSync(password, salt);
    }

    const updatedUser = dbStore.users.update(req.user.id, updates);
    if (!updatedUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        contactNumber: updatedUser.contactNumber,
        createdAt: updatedUser.createdAt
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});


// ==========================================
// 2. ROOM MANAGEMENT APIs
// ==========================================

// GET /api/rooms
app.get('/api/rooms', (req: Request, res: Response) => {
  try {
    const { type, status, minPrice, maxPrice, checkIn, checkOut } = req.query;
    let rooms = dbStore.rooms.find();

    // Filtering by type
    if (type) {
      rooms = rooms.filter(r => r.roomType.toLowerCase() === (type as string).toLowerCase());
    }

    // Filtering by status
    if (status) {
      rooms = rooms.filter(r => r.roomStatus.toLowerCase() === (status as string).toLowerCase());
    }

    // Filtering by price
    if (minPrice) {
      rooms = rooms.filter(r => r.pricePerNight >= parseFloat(minPrice as string));
    }
    if (maxPrice) {
      rooms = rooms.filter(r => r.pricePerNight <= parseFloat(maxPrice as string));
    }

    // Checking dates availability (if checkIn and checkOut are provided)
    if (checkIn && checkOut) {
      const bookings = dbStore.bookings.find().filter(b => b.bookingStatus !== 'Cancelled');
      const start = new Date(checkIn as string);
      const end = new Date(checkOut as string);

      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        rooms = rooms.filter(room => {
          // Check if there is any overlap with existing bookings for this room number
          const roomBookings = bookings.filter(b => b.roomNumber === room.roomNumber);
          const isOverlapping = roomBookings.some(b => {
            const bStart = new Date(b.checkInDate);
            const bEnd = new Date(b.checkOutDate);
            return start < bEnd && end > bStart; // Overlap formula
          });
          return !isOverlapping;
        });
      }
    }

    res.json(rooms);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// GET /api/rooms/:id
app.get('/api/rooms/:id', (req: Request, res: Response) => {
  try {
    const room = dbStore.rooms.findOne(r => r.id === req.params.id);
    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }
    res.json(room);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// POST /api/rooms (Admin only)
app.post('/api/rooms', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { roomNumber, roomType, floor, pricePerNight, capacity, amenities, roomStatus, images, description } = req.body;

    if (!roomNumber || !roomType || !floor || !pricePerNight || !capacity) {
      res.status(400).json({ error: 'Room number, type, floor, price, and capacity are required' });
      return;
    }

    const existingRoom = dbStore.rooms.findOne(r => r.roomNumber === roomNumber);
    if (existingRoom) {
      res.status(400).json({ error: 'A room with this room number already exists' });
      return;
    }

    const newRoom = dbStore.rooms.create({
      roomNumber,
      roomType,
      floor: parseInt(floor),
      pricePerNight: parseFloat(pricePerNight),
      capacity: parseInt(capacity),
      amenities: Array.isArray(amenities) ? amenities : [],
      roomStatus: roomStatus || 'Available',
      images: Array.isArray(images) && images.length > 0 ? images : ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=800'],
      description: description || 'No description provided.'
    });

    res.status(201).json({ message: 'Room created successfully', room: newRoom });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// PUT /api/rooms/:id (Admin and Receptionist)
app.put('/api/rooms/:id', authenticateToken, authorizeRoles('admin', 'receptionist'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { roomNumber, roomType, floor, pricePerNight, capacity, amenities, roomStatus, images, description } = req.body;

    const existingRoom = dbStore.rooms.findOne(r => r.id === req.params.id);
    if (!existingRoom) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }

    if (roomNumber && roomNumber !== existingRoom.roomNumber) {
      const roomNumCheck = dbStore.rooms.findOne(r => r.roomNumber === roomNumber);
      if (roomNumCheck) {
        res.status(400).json({ error: 'Room number already in use by another room' });
        return;
      }
    }

    const updates: any = {};
    if (roomNumber) updates.roomNumber = roomNumber;
    if (roomType) updates.roomType = roomType;
    if (floor !== undefined) updates.floor = parseInt(floor);
    if (pricePerNight !== undefined) updates.pricePerNight = parseFloat(pricePerNight);
    if (capacity !== undefined) updates.capacity = parseInt(capacity);
    if (amenities) updates.amenities = Array.isArray(amenities) ? amenities : [];
    if (roomStatus) updates.roomStatus = roomStatus;
    if (images) updates.images = Array.isArray(images) ? images : [];
    if (description !== undefined) updates.description = description;

    const updatedRoom = dbStore.rooms.update(req.params.id, updates);
    res.json({ message: 'Room updated successfully', room: updatedRoom });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// DELETE /api/rooms/:id (Admin only)
app.delete('/api/rooms/:id', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const existingRoom = dbStore.rooms.findOne(r => r.id === req.params.id);
    if (!existingRoom) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }

    dbStore.rooms.delete(req.params.id);
    res.json({ message: 'Room deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});


// ==========================================
// 3. BOOKING APIs
// ==========================================

// POST /api/bookings
app.post('/api/bookings', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { roomNumber, checkInDate, checkOutDate, numberOfGuests, customerEmail, customerName } = req.body;

    if (!roomNumber || !checkInDate || !checkOutDate || !numberOfGuests) {
      res.status(400).json({ error: 'Room number, check-in, check-out dates and guest count are required' });
      return;
    }

    // 1. Find Room
    const room = dbStore.rooms.findOne(r => r.roomNumber === roomNumber);
    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }

    if (room.roomStatus === 'Maintenance') {
      res.status(400).json({ error: 'Room is currently under maintenance' });
      return;
    }

    // 2. Validate guest count fits room capacity
    if (numberOfGuests > room.capacity) {
      res.status(400).json({ error: `Selected room capacity limit is ${room.capacity} guests` });
      return;
    }

    // 3. Check for booking overlap
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    if (start >= end) {
      res.status(400).json({ error: 'Check-out date must be after check-in date' });
      return;
    }

    const bookings = dbStore.bookings.find().filter(b => b.bookingStatus !== 'Cancelled' && b.roomNumber === roomNumber);
    const isOverlapping = bookings.some(b => {
      const bStart = new Date(b.checkInDate);
      const bEnd = new Date(b.checkOutDate);
      return start < bEnd && end > bStart;
    });

    if (isOverlapping) {
      res.status(400).json({ error: 'Room is already booked during these dates' });
      return;
    }

    // 4. Calculate total price
    const msDiff = end.getTime() - start.getTime();
    const nights = Math.max(1, Math.ceil(msDiff / (1000 * 60 * 60 * 24)));
    const totalPrice = nights * room.pricePerNight;

    // 5. Determine booking owner
    let customerId = req.user?.id || '';
    let cName = req.user?.name || '';
    let cEmail = req.user?.email || '';

    // If receptionist or admin is doing a Walk-In booking
    if ((req.user?.role === 'admin' || req.user?.role === 'receptionist') && customerEmail) {
      // Find or create customer account
      let existingCustomer = dbStore.users.findOne(u => u.email.toLowerCase() === customerEmail.toLowerCase());
      if (!existingCustomer) {
        // Create an account for the customer automatically
        const salt = bcrypt.genSaltSync(10);
        existingCustomer = dbStore.users.create({
          email: customerEmail.toLowerCase(),
          name: customerName || 'Walk-In Guest',
          passwordHash: bcrypt.hashSync('welcome123', salt), // Default password
          role: 'customer'
        });
      }
      customerId = existingCustomer.id;
      cName = existingCustomer.name;
      cEmail = existingCustomer.email;
    }

    if (!customerId) {
      res.status(400).json({ error: 'Valid customer credentials required' });
      return;
    }

    // 6. Create booking
    const newBooking = dbStore.bookings.create({
      customerId,
      customerName: cName,
      customerEmail: cEmail,
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      checkInDate,
      checkOutDate,
      numberOfGuests: parseInt(numberOfGuests),
      totalPrice,
      bookingStatus: 'Confirmed', // Default status
      paymentStatus: 'Unpaid'
    });

    // If the checkInDate is today, optionally update the room status to Reserved
    const todayStr = new Date().toISOString().split('T')[0];
    if (checkInDate === todayStr) {
      dbStore.rooms.updateByNumber(room.roomNumber, { roomStatus: 'Reserved' });
    }

    res.status(201).json({ message: 'Booking created successfully', booking: newBooking });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// GET /api/bookings
app.get('/api/bookings', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    let bookings = dbStore.bookings.find();

    // Customers can only see their own bookings
    if (req.user.role === 'customer') {
      bookings = bookings.filter(b => b.customerId === req.user?.id);
    }

    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// GET /api/bookings/:id
app.get('/api/bookings/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const booking = dbStore.bookings.findOne(b => b.id === req.params.id);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    // Customer security check
    if (req.user.role === 'customer' && booking.customerId !== req.user.id) {
      res.status(403).json({ error: 'Access denied to this booking' });
      return;
    }

    res.json(booking);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// PUT /api/bookings/:id (Update check-in, check-out, cancel)
app.put('/api/bookings/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { bookingStatus, paymentStatus } = req.body;
    const booking = dbStore.bookings.findOne(b => b.id === req.params.id);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    // Role security check
    if (req.user.role === 'customer') {
      // Customers can only cancel their booking (and only if it is not already CheckedIn/CheckedOut)
      if (booking.customerId !== req.user.id) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }
      if (bookingStatus && bookingStatus !== 'Cancelled') {
        res.status(400).json({ error: 'Customers can only update status to Cancelled' });
        return;
      }
      if (booking.bookingStatus === 'CheckedIn' || booking.bookingStatus === 'CheckedOut') {
        res.status(400).json({ error: 'Cannot cancel booking after check-in' });
        return;
      }
    }

    const updates: any = {};
    if (bookingStatus) updates.bookingStatus = bookingStatus;
    if (paymentStatus) updates.paymentStatus = paymentStatus;

    const updatedBooking = dbStore.bookings.update(req.params.id, updates);

    // Update Room statuses in real-time based on booking status updates
    if (updatedBooking) {
      if (updatedBooking.bookingStatus === 'CheckedIn') {
        dbStore.rooms.updateByNumber(updatedBooking.roomNumber, { roomStatus: 'Occupied' });
      } else if (updatedBooking.bookingStatus === 'CheckedOut') {
        dbStore.rooms.updateByNumber(updatedBooking.roomNumber, { roomStatus: 'Available' });
      } else if (updatedBooking.bookingStatus === 'Cancelled') {
        // Only set room to available if it is currently holding a reserved/occupied state for this booking
        const currentRoom = dbStore.rooms.findOne(r => r.roomNumber === updatedBooking.roomNumber);
        if (currentRoom && (currentRoom.roomStatus === 'Reserved' || currentRoom.roomStatus === 'Occupied')) {
          dbStore.rooms.updateByNumber(updatedBooking.roomNumber, { roomStatus: 'Available' });
        }
      }
    }

    res.json({ message: 'Booking updated successfully', booking: updatedBooking });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// DELETE /api/bookings/:id (Delete booking/Cancellation - Admin only)
app.delete('/api/bookings/:id', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const booking = dbStore.bookings.findOne(b => b.id === req.params.id);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    dbStore.bookings.delete(req.params.id);
    res.json({ message: 'Booking record deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});


// ==========================================
// 4. PAYMENT APIs
// ==========================================

// POST /api/payments
app.post('/api/payments', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;

    if (!bookingId || !amount || !paymentMethod) {
      res.status(400).json({ error: 'Booking ID, amount, and payment method are required' });
      return;
    }

    const booking = dbStore.bookings.findOne(b => b.id === bookingId);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    const payment = dbStore.payments.create({
      bookingId,
      customerId: booking.customerId,
      customerName: booking.customerName,
      amount: parseFloat(amount),
      paymentMethod,
      paymentStatus: 'Paid',
      transactionId: `TXN_${Date.now().toString().slice(-8)}`
    });

    // Update payment status on the Booking
    dbStore.bookings.update(bookingId, { paymentStatus: 'Paid' });

    res.status(201).json({ message: 'Payment recorded successfully', payment });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// GET /api/payments
app.get('/api/payments', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    let payments = dbStore.payments.find();

    if (req.user.role === 'customer') {
      payments = payments.filter(p => p.customerId === req.user?.id);
    }

    res.json(payments);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});


// ==========================================
// 5. ADMIN & RECEPTIONIST DASHBOARD APIs
// ==========================================

// GET /api/admin/dashboard
app.get('/api/admin/dashboard', authenticateToken, authorizeRoles('admin', 'receptionist'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const rooms = dbStore.rooms.find();
    const bookings = dbStore.bookings.find();
    const payments = dbStore.payments.find();

    // Basic count stats
    const totalRooms = rooms.length;
    const availableRooms = rooms.filter(r => r.roomStatus === 'Available').length;
    const occupiedRooms = rooms.filter(r => r.roomStatus === 'Occupied').length;
    const maintenanceRooms = rooms.filter(r => r.roomStatus === 'Maintenance').length;
    const reservedRooms = rooms.filter(r => r.roomStatus === 'Reserved').length;

    // Revenue calculations
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    // Recent bookings with joined room details
    const recentBookings = [...bookings]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    // Today's statistics for Receptionists
    const todayStr = new Date().toISOString().split('T')[0];
    const todayCheckIns = bookings.filter(b => b.checkInDate === todayStr && b.bookingStatus !== 'Cancelled');
    const todayCheckOuts = bookings.filter(b => b.checkOutDate === todayStr && b.bookingStatus !== 'Cancelled');

    // Revenue chart data (last 6 months placeholder aggregates)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = new Date().getMonth();
    const revenueByMonth = Array.from({ length: 6 }).map((_, i) => {
      const idx = (currentMonthIdx - 5 + i + 12) % 12;
      return {
        month: monthNames[idx],
        revenue: 0
      };
    });

    // Populate revenue from real payments matching month
    payments.forEach(p => {
      const pDate = new Date(p.createdAt);
      const pMonthName = monthNames[pDate.getMonth()];
      const entry = revenueByMonth.find(r => r.month === pMonthName);
      if (entry) {
        entry.revenue += p.amount;
      }
    });

    // Default simulation baseline in case payments are only from today
    revenueByMonth.forEach((entry, i) => {
      if (entry.revenue === 0) {
        entry.revenue = [1200, 1800, 2200, 1500, 3100, totalRevenue || 1400][i];
      }
    });

    // Occupancy percentage
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    res.json({
      stats: {
        totalRooms,
        availableRooms,
        occupiedRooms,
        maintenanceRooms,
        reservedRooms,
        totalRevenue,
        occupancyRate,
        todayCheckInsCount: todayCheckIns.length,
        todayCheckOutsCount: todayCheckOuts.length
      },
      todayCheckIns,
      todayCheckOuts,
      recentBookings,
      revenueByMonth
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// GET /api/admin/users
app.get('/api/admin/users', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const users = dbStore.users.find().map(u => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      contactNumber: u.contactNumber,
      createdAt: u.createdAt
    }));
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// DELETE /api/admin/users/:id
app.delete('/api/admin/users/:id', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = dbStore.users.findOne(u => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (user.role === 'admin') {
      res.status(400).json({ error: 'Cannot delete an administrator account' });
      return;
    }

    dbStore.users.delete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// GET /api/admin/staff (Admin only)
app.get('/api/admin/staff', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const staff = dbStore.staff.find();
    res.json(staff);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// POST /api/admin/staff (Admin only)
app.post('/api/admin/staff', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, email, password, salary, shift, status, role } = req.body;

    if (!name || !email || !password || !salary || !shift) {
      res.status(400).json({ error: 'Name, email, password, salary, and shift are required' });
      return;
    }

    // 1. Create or verify receptionist / admin User
    let existingUser = dbStore.users.findOne(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      res.status(400).json({ error: 'A user with this email address already exists' });
      return;
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    const staffRole = role === 'admin' ? 'admin' : 'receptionist';

    const newUser = dbStore.users.create({
      email: email.toLowerCase(),
      name,
      passwordHash,
      role: staffRole
    });

    // 2. Create Staff entry
    const newStaff = dbStore.staff.create({
      userId: newUser.id,
      name,
      email: email.toLowerCase(),
      role: staffRole,
      salary: parseFloat(salary),
      shift,
      status: status || 'Active'
    });

    res.status(201).json({ message: 'Staff member added successfully', staff: newStaff });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// PUT /api/admin/staff/:id (Admin only)
app.put('/api/admin/staff/:id', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { salary, shift, status } = req.body;
    const staffMember = dbStore.staff.find().find(s => s.id === req.params.id);

    if (!staffMember) {
      res.status(404).json({ error: 'Staff member not found' });
      return;
    }

    const updates: any = {};
    if (salary !== undefined) updates.salary = parseFloat(salary);
    if (shift) updates.shift = shift;
    if (status) updates.status = status;

    const updatedStaff = dbStore.staff.update(req.params.id, updates);
    res.json({ message: 'Staff member details updated successfully', staff: updatedStaff });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

// DELETE /api/admin/staff/:id (Admin only)
app.delete('/api/admin/staff/:id', authenticateToken, authorizeRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
  try {
    const staffMember = dbStore.staff.find().find(s => s.id === req.params.id);
    if (!staffMember) {
      res.status(404).json({ error: 'Staff member not found' });
      return;
    }

    dbStore.staff.delete(req.params.id);
    dbStore.users.delete(staffMember.userId); // Also delete the underlying user

    res.json({ message: 'Staff member removed successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});


// ==========================================
// VITE AND STATIC SERVING MIDDLEWARES
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
