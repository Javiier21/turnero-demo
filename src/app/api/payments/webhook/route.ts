import { NextRequest, NextResponse } from 'next/server'
import { getDb, saveDb } from '@/lib/jsonDb'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { bookingId, action } = body // action: 'APPROVE', 'REJECT', 'PENDING'

    if (!bookingId || !action) {
      return NextResponse.json({ error: 'Faltan parámetros' }, { status: 400 })
    }

    const db = getDb()
    const booking = db.bookings.find(b => b.id === bookingId)
    if (!booking) {
      return NextResponse.json({ error: 'Reserva no encontrada' }, { status: 404 })
    }

    if (action === 'APPROVE') {
      booking.paymentStatus = 'APPROVED'
      booking.status = 'CONFIRMED'
      booking.whatsappStatus = 'SENT' // Simulate successful official WhatsApp API dispatch
      booking.updatedAt = new Date().toISOString()
    } else if (action === 'REJECT') {
      booking.paymentStatus = 'REJECTED'
      booking.status = 'CANCELLED'
      booking.updatedAt = new Date().toISOString()
    } else if (action === 'EXPIRED') {
      booking.paymentStatus = 'EXPIRED'
      booking.status = 'CANCELLED'
      booking.updatedAt = new Date().toISOString()
    }

    saveDb(db)

    return NextResponse.json({ success: true, booking })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error en pago' }, { status: 500 })
  }
}
