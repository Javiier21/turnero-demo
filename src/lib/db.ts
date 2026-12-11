import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'dev.db')
const db = new Database(dbPath)

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS Settings (
    id TEXT PRIMARY KEY,
    barbershopName TEXT NOT NULL,
    logoUrl TEXT NOT NULL,
    primaryColor TEXT NOT NULL,
    address TEXT NOT NULL,
    whatsappNumber TEXT NOT NULL,
    currency TEXT NOT NULL,
    timezone TEXT NOT NULL,
    minAdvanceHours INTEGER NOT NULL,
    maxAdvanceDays INTEGER NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS Service (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    durationMin INTEGER NOT NULL,
    price REAL NOT NULL,
    active INTEGER NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS Barber (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    photoUrl TEXT NOT NULL,
    specialties TEXT NOT NULL,
    active INTEGER NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS BarberService (
    barberId TEXT NOT NULL,
    serviceId TEXT NOT NULL,
    PRIMARY KEY (barberId, serviceId),
    FOREIGN KEY (barberId) REFERENCES Barber(id) ON DELETE CASCADE,
    FOREIGN KEY (serviceId) REFERENCES Service(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS Schedule (
    id TEXT PRIMARY KEY,
    barberId TEXT NOT NULL,
    dayOfWeek INTEGER NOT NULL,
    startTime TEXT NOT NULL,
    endTime TEXT NOT NULL,
    breakStart TEXT,
    breakEnd TEXT,
    FOREIGN KEY (barberId) REFERENCES Barber(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS Booking (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    serviceId TEXT NOT NULL,
    serviceName TEXT NOT NULL,
    servicePrice REAL NOT NULL,
    serviceDuration INTEGER NOT NULL,
    barberId TEXT NOT NULL,
    barberName TEXT NOT NULL,
    date TEXT NOT NULL,
    clientName TEXT NOT NULL,
    clientPhone TEXT NOT NULL,
    clientEmail TEXT,
    notes TEXT,
    status TEXT NOT NULL,
    paymentStatus TEXT NOT NULL,
    paymentId TEXT,
    paymentMethod TEXT NOT NULL,
    whatsappStatus TEXT NOT NULL,
    whatsappError TEXT,
    expiresAt TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    FOREIGN KEY (serviceId) REFERENCES Service(id),
    FOREIGN KEY (barberId) REFERENCES Barber(id)
  );
`)

export default db
