import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.join(process.cwd(), 'data');

// Core interfaces
export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: 'admin' | 'receptionist' | 'customer';
  contactNumber?: string;
  createdAt: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  roomType: 'Single' | 'Double' | 'Deluxe Suite' | 'Executive Suite' | 'President Suite';
  floor: number;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  roomStatus: 'Available' | 'Occupied' | 'Reserved' | 'Maintenance';
  images: string[];
  description: string;
}

export interface Booking {
  id: string;
  customerId: string; // references User
  customerName: string;
  customerEmail: string;
  roomNumber: string; // references Room roomNumber
  roomType: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  numberOfGuests: number;
  totalPrice: number;
  bookingStatus: 'Pending' | 'Confirmed' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  paymentStatus: 'Unpaid' | 'Paid';
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentMethod: 'Online' | 'Cash';
  paymentStatus: 'Paid' | 'Refunded';
  transactionId: string;
  createdAt: string;
}

export interface Staff {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'receptionist' | 'admin';
  salary: number;
  shift: 'Morning' | 'Evening' | 'Night';
  status: 'Active' | 'Inactive';
}

// Low-level database helper
class JsonDatabase {
  private getFilePath(collection: string): string {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    return path.join(DATA_DIR, `${collection}.json`);
  }

  public read<T>(collection: string): T[] {
    const file = this.getFilePath(collection);
    if (!fs.existsSync(file)) {
      return [];
    }
    try {
      const content = fs.readFileSync(file, 'utf-8');
      return JSON.parse(content) as T[];
    } catch (e) {
      console.error(`Error reading collection ${collection}:`, e);
      return [];
    }
  }

  public write<T>(collection: string, data: T[]): void {
    const file = this.getFilePath(collection);
    try {
      fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error(`Error writing collection ${collection}:`, e);
    }
  }
}

const db = new JsonDatabase();

// Repository pattern wrapper
export const dbStore = {
  // Users
  users: {
    find: () => db.read<User>('users'),
    findOne: (predicate: (u: User) => boolean) => db.read<User>('users').find(predicate),
    create: (user: Omit<User, 'id' | 'createdAt'>) => {
      const users = db.read<User>('users');
      const newUser: User = {
        ...user,
        id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      db.write<User>('users', users);
      return newUser;
    },
    update: (id: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>) => {
      const users = db.read<User>('users');
      const idx = users.findIndex(u => u.id === id);
      if (idx === -1) return null;
      users[idx] = { ...users[idx], ...updates };
      db.write<User>('users', users);
      return users[idx];
    },
    delete: (id: string) => {
      const users = db.read<User>('users');
      const filtered = users.filter(u => u.id !== id);
      db.write<User>('users', filtered);
      return true;
    }
  },

  // Rooms
  rooms: {
    find: () => db.read<Room>('rooms'),
    findOne: (predicate: (r: Room) => boolean) => db.read<Room>('rooms').find(predicate),
    create: (room: Omit<Room, 'id'>) => {
      const rooms = db.read<Room>('rooms');
      const newRoom: Room = {
        ...room,
        id: `rm_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`
      };
      rooms.push(newRoom);
      db.write<Room>('rooms', rooms);
      return newRoom;
    },
    update: (id: string, updates: Partial<Omit<Room, 'id'>>) => {
      const rooms = db.read<Room>('rooms');
      const idx = rooms.findIndex(r => r.id === id);
      if (idx === -1) return null;
      rooms[idx] = { ...rooms[idx], ...updates };
      db.write<Room>('rooms', rooms);
      return rooms[idx];
    },
    updateByNumber: (roomNumber: string, updates: Partial<Omit<Room, 'id'>>) => {
      const rooms = db.read<Room>('rooms');
      const idx = rooms.findIndex(r => r.roomNumber === roomNumber);
      if (idx === -1) return null;
      rooms[idx] = { ...rooms[idx], ...updates };
      db.write<Room>('rooms', rooms);
      return rooms[idx];
    },
    delete: (id: string) => {
      const rooms = db.read<Room>('rooms');
      const filtered = rooms.filter(r => r.id !== id);
      db.write<Room>('rooms', filtered);
      return true;
    }
  },

  // Bookings
  bookings: {
    find: () => db.read<Booking>('bookings'),
    findOne: (predicate: (b: Booking) => boolean) => db.read<Booking>('bookings').find(predicate),
    create: (booking: Omit<Booking, 'id' | 'createdAt'>) => {
      const bookings = db.read<Booking>('bookings');
      const newBooking: Booking = {
        ...booking,
        id: `bk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        createdAt: new Date().toISOString()
      };
      bookings.push(newBooking);
      db.write<Booking>('bookings', bookings);
      return newBooking;
    },
    update: (id: string, updates: Partial<Omit<Booking, 'id' | 'createdAt'>>) => {
      const bookings = db.read<Booking>('bookings');
      const idx = bookings.findIndex(b => b.id === id);
      if (idx === -1) return null;
      bookings[idx] = { ...bookings[idx], ...updates };
      db.write<Booking>('bookings', bookings);
      return bookings[idx];
    },
    delete: (id: string) => {
      const bookings = db.read<Booking>('bookings');
      const filtered = bookings.filter(b => b.id !== id);
      db.write<Booking>('bookings', filtered);
      return true;
    }
  },

  // Payments
  payments: {
    find: () => db.read<Payment>('payments'),
    create: (payment: Omit<Payment, 'id' | 'createdAt'>) => {
      const payments = db.read<Payment>('payments');
      const newPayment: Payment = {
        ...payment,
        id: `pm_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        createdAt: new Date().toISOString()
      };
      payments.push(newPayment);
      db.write<Payment>('payments', payments);
      return newPayment;
    }
  },

  // Staff
  staff: {
    find: () => db.read<Staff>('staff'),
    create: (member: Omit<Staff, 'id'>) => {
      const staff = db.read<Staff>('staff');
      const newMember: Staff = {
        ...member,
        id: `stf_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`
      };
      staff.push(newMember);
      db.write<Staff>('staff', staff);
      return newMember;
    },
    update: (id: string, updates: Partial<Omit<Staff, 'id'>>) => {
      const staff = db.read<Staff>('staff');
      const idx = staff.findIndex(s => s.id === id);
      if (idx === -1) return null;
      staff[idx] = { ...staff[idx], ...updates };
      db.write<Staff>('staff', staff);
      return staff[idx];
    },
    delete: (id: string) => {
      const staff = db.read<Staff>('staff');
      const filtered = staff.filter(s => s.id !== id);
      db.write<Staff>('staff', filtered);
      return true;
    }
  }
};

// Seeding logic
export function seedDatabase() {
  console.log('Verifying and seeding database...');

  // 1. Seed Users
  const users = dbStore.users.find();
  let adminUser: User | undefined;
  let recUser: User | undefined;
  let custUser: User | undefined;

  if (users.length === 0) {
    const salt = bcrypt.genSaltSync(10);
    
    adminUser = dbStore.users.create({
      email: 'admin@hotel.com',
      name: 'Eleanor Vance (Admin)',
      passwordHash: bcrypt.hashSync('admin123', salt),
      role: 'admin',
      contactNumber: '+1 (555) 019-2834'
    });

    recUser = dbStore.users.create({
      email: 'staff@hotel.com',
      name: 'James Carter (Receptionist)',
      passwordHash: bcrypt.hashSync('staff123', salt),
      role: 'receptionist',
      contactNumber: '+1 (555) 014-9821'
    });

    custUser = dbStore.users.create({
      email: 'customer@hotel.com',
      name: 'Sarah Connor (Customer)',
      passwordHash: bcrypt.hashSync('customer123', salt),
      role: 'customer',
      contactNumber: '+1 (555) 012-3456'
    });
    console.log('Seeded users successfully.');
  } else {
    adminUser = users.find(u => u.role === 'admin');
    recUser = users.find(u => u.role === 'receptionist');
    custUser = users.find(u => u.role === 'customer');
  }

  // 2. Seed Rooms
  const rooms = dbStore.rooms.find();
  if (rooms.length === 0) {
    const defaultRooms: Omit<Room, 'id'>[] = [
      {
        roomNumber: '101',
        roomType: 'Single',
        floor: 1,
        pricePerNight: 95,
        capacity: 1,
        amenities: ['Free WiFi', 'Air Conditioning', 'LED TV', 'Coffee Maker', 'Work Desk'],
        roomStatus: 'Available',
        images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=800'],
        description: 'A cozy, comfortable room designed for single travelers, featuring modern amenities and a clean workspace.'
      },
      {
        roomNumber: '102',
        roomType: 'Double',
        floor: 1,
        pricePerNight: 150,
        capacity: 2,
        amenities: ['Free WiFi', 'Air Conditioning', 'LED TV', 'Mini Bar', 'Bathtub', 'Balcony'],
        roomStatus: 'Available',
        images: ['https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=800'],
        description: 'Perfect for couples or friends, featuring two twin beds or one king bed, complete with a private balcony.'
      },
      {
        roomNumber: '201',
        roomType: 'Deluxe Suite',
        floor: 2,
        pricePerNight: 245,
        capacity: 3,
        amenities: ['Free WiFi', 'Air Conditioning', 'Smart TV', 'Mini Fridge', 'Bathtub', 'Ocean View', 'Safe'],
        roomStatus: 'Occupied',
        images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=800'],
        description: 'An elegant suite offering beautiful ocean vistas, a relaxing lounging zone, and state-of-the-art room controls.'
      },
      {
        roomNumber: '202',
        roomType: 'Executive Suite',
        floor: 2,
        pricePerNight: 395,
        capacity: 4,
        amenities: ['Free WiFi', 'Central AC', '65" Smart TV', 'Espresso Machine', 'Kitchenette', 'Premium Sound System'],
        roomStatus: 'Available',
        images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=800'],
        description: 'Our executive tier room built with premium business travel and luxury leisure in mind. Features a separate working layout.'
      },
      {
        roomNumber: '301',
        roomType: 'President Suite',
        floor: 3,
        pricePerNight: 799,
        capacity: 6,
        amenities: ['24/7 Butler Service', 'Private Pool', 'Jacuzzi', 'Full Kitchen', 'Panoramic Terrace', 'Private Elevator Access'],
        roomStatus: 'Reserved',
        images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=800'],
        description: 'The pinnacle of luxury. Unmatched space, top-of-the-line kitchen, private pool, and majestic skyline lookouts.'
      },
      {
        roomNumber: '302',
        roomType: 'Single',
        floor: 3,
        pricePerNight: 110,
        capacity: 1,
        amenities: ['Free WiFi', 'Air Conditioning', 'LED TV'],
        roomStatus: 'Maintenance',
        images: ['https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&q=80&w=800'],
        description: 'Standard single room currently receiving plumbing system and lighting upgrades.'
      }
    ];

    defaultRooms.forEach(r => dbStore.rooms.create(r));
    console.log('Seeded rooms successfully.');
  }

  // 3. Seed Staff
  const staff = dbStore.staff.find();
  if (staff.length === 0 && recUser) {
    dbStore.staff.create({
      userId: recUser.id,
      name: recUser.name,
      email: recUser.email,
      role: 'receptionist',
      salary: 3200,
      shift: 'Morning',
      status: 'Active'
    });
    console.log('Seeded staff successfully.');
  }

  // 4. Seed Bookings & Payments
  const bookings = dbStore.bookings.find();
  if (bookings.length === 0 && custUser) {
    // Booking 1: Checked Out historical booking
    const bk1 = dbStore.bookings.create({
      customerId: custUser.id,
      customerName: custUser.name,
      customerEmail: custUser.email,
      roomNumber: '101',
      roomType: 'Single',
      checkInDate: '2026-06-15',
      checkOutDate: '2026-06-18',
      numberOfGuests: 1,
      totalPrice: 285,
      bookingStatus: 'CheckedOut',
      paymentStatus: 'Paid'
    });

    dbStore.payments.create({
      bookingId: bk1.id,
      customerId: custUser.id,
      customerName: custUser.name,
      amount: 285,
      paymentMethod: 'Online',
      paymentStatus: 'Paid',
      transactionId: 'TXN_99213812'
    });

    // Booking 2: Active booking in Room 201 (occupied)
    const bk2 = dbStore.bookings.create({
      customerId: custUser.id,
      customerName: custUser.name,
      customerEmail: custUser.email,
      roomNumber: '201',
      roomType: 'Deluxe Suite',
      checkInDate: '2026-07-02',
      checkOutDate: '2026-07-06',
      numberOfGuests: 2,
      totalPrice: 980,
      bookingStatus: 'CheckedIn',
      paymentStatus: 'Paid'
    });

    dbStore.payments.create({
      bookingId: bk2.id,
      customerId: custUser.id,
      customerName: custUser.name,
      amount: 980,
      paymentMethod: 'Online',
      paymentStatus: 'Paid',
      transactionId: 'TXN_81927391'
    });

    // Booking 3: Reserved booking in Room 301
    dbStore.bookings.create({
      customerId: custUser.id,
      customerName: custUser.name,
      customerEmail: custUser.email,
      roomNumber: '301',
      roomType: 'President Suite',
      checkInDate: '2026-07-10',
      checkOutDate: '2026-07-14',
      numberOfGuests: 4,
      totalPrice: 3196,
      bookingStatus: 'Confirmed',
      paymentStatus: 'Unpaid'
    });

    console.log('Seeded bookings and payments successfully.');
  }
}
