import fs from 'fs'
import path from 'path'

// Simple JSON file-based database for ultimate reliability and zero native compilation issues!
const DB_FILE = path.join(process.cwd(), 'data.json')

export interface Settings {
  barbershopName: string
  logoUrl: string
  primaryColor: string
  address: string
  whatsappNumber: string
  currency: string
  timezone: string
  minAdvanceHours: number
  maxAdvanceDays: number
}

export interface Service {
  id: string
  name: string
  description: string
  durationMin: number
  price: number
  active: boolean
}

export interface Barber {
  id: string
  name: string
  photoUrl: string
  specialties: string
  active: boolean
  serviceIds: string[]
}

export interface Booking {
  id: string
  code: string
  serviceId: string
  serviceName: string
  servicePrice: number
  serviceDuration: number
  barberId: string
  barberName: string
  date: string // ISO string
  clientName: string
  clientPhone: string
  clientEmail?: string
  notes?: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'
  paymentStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'REFUNDED'
  paymentId?: string
  paymentMethod: 'ONLINE' | 'CASH' | 'MANUAL'
  whatsappStatus: 'PENDING' | 'SENT' | 'FAILED'
  whatsappError?: string
  expiresAt?: string
  createdAt: string
  updatedAt: string
}

export interface DatabaseSchema {
  settings: Settings
  services: Service[]
  barbers: Barber[]
  bookings: Booking[]
}

const defaultData: DatabaseSchema = {
  settings: {
    barbershopName: 'Barbería Norte',
    logoUrl: '',
    primaryColor: '#111827',
    address: 'Av. Corrientes 1234, CABA',
    whatsappNumber: '+5491112345678',
    currency: 'ARS',
    timezone: 'America/Argentina/Buenos_Aires',
    minAdvanceHours: 2,
    maxAdvanceDays: 30,
  },
  services: [
    {
      id: 'srv-1',
      name: 'Corte de cabello',
      description: 'Corte clásico o moderno con lavado y peinado incluido.',
      durationMin: 30,
      price: 5000,
      active: true,
    },
    {
      id: 'srv-2',
      name: 'Arreglo de barba',
      description: 'Perfilado de barba con navaja, toallas calientes y productos hidratantes.',
      durationMin: 20,
      price: 3500,
      active: true,
    },
    {
      id: 'srv-3',
      name: 'Corte + barba',
      description: 'Nuestro servicio completo para una renovación total.',
      durationMin: 50,
      price: 7500,
      active: true,
    },
  ],
  barbers: [
    {
      id: 'barber-1',
      name: 'Lucas Gómez',
      photoUrl: '/barberos/1.svg',
      specialties: 'Cortes clásicos, Fade, Barba detallada',
      active: true,
      serviceIds: ['srv-1', 'srv-2', 'srv-3'],
    },
    {
      id: 'barber-2',
      name: 'Matías Roldán',
      photoUrl: '/barberos/2.svg',
      specialties: 'Estilos modernos, Diseños, Mullet',
      active: true,
      serviceIds: ['srv-1', 'srv-2', 'srv-3'],
    },
    {
      id: 'barber-3',
      name: 'Joaquín Poggio',
      photoUrl: '/barberos/3.svg',
      specialties: 'Barba tradicional, Afeitado clásico, Tijera',
      active: true,
      serviceIds: ['srv-1', 'srv-2', 'srv-3'],
    },
  ],
  bookings: [
    {
      id: 'bk-demo-1',
      code: 'DEMO-1042',
      serviceId: 'srv-1',
      serviceName: 'Corte de cabello',
      servicePrice: 5000,
      serviceDuration: 30,
      barberId: 'barber-1',
      barberName: 'Lucas Gómez',
      date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
      clientName: 'Carlos Pérez',
      clientPhone: '+5491187654321',
      clientEmail: 'carlos@example.com',
      notes: 'Primer corte en la barbería',
      status: 'CONFIRMED',
      paymentStatus: 'APPROVED',
      paymentId: 'mp-demo-9988',
      paymentMethod: 'ONLINE',
      whatsappStatus: 'SENT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
}

export function getDb(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    saveDb(defaultData)
    return defaultData
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8')
    return JSON.parse(raw) as DatabaseSchema
  } catch (e) {
    return defaultData
  }
}

export function saveDb(data: DatabaseSchema): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8')
}
