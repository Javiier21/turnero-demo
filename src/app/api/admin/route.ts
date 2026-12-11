import { NextRequest, NextResponse } from 'next/server'
import { getDb, saveDb } from '@/lib/jsonDb'

export async function GET(req: NextRequest) {
  const db = getDb()
  return NextResponse.json({
    settings: db.settings,
    services: db.services,
    barbers: db.barbers,
    bookings: db.bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  })
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const db = getDb()

    if (body.settings) {
      db.settings = { ...db.settings, ...body.settings }
    }
    if (body.service) {
      if (body.deleteServiceId) {
        db.services = db.services.filter(s => s.id !== body.deleteServiceId)
      } else {
        const idx = db.services.findIndex(s => s.id === body.service.id)
        if (idx >= 0) {
          db.services[idx] = { ...db.services[idx], ...body.service }
        } else {
          db.services.push({ ...body.service, id: `srv-${Date.now()}`, active: true })
        }
      }
    }
    if (body.barber) {
      const idx = db.barbers.findIndex(b => b.id === body.barber.id)
      if (idx >= 0) {
        db.barbers[idx] = { ...db.barbers[idx], ...body.barber }
      } else {
        db.barbers.push({ ...body.barber, id: `barber-${Date.now()}` })
      }
    }
    if (body.bookingStatus) {
      const { bookingId, status, paymentStatus } = body.bookingStatus
      const bk = db.bookings.find(b => b.id === bookingId)
      if (bk) {
        if (status) bk.status = status
        if (paymentStatus) bk.paymentStatus = paymentStatus
        bk.updatedAt = new Date().toISOString()
      }
    }

    saveDb(db)
    return NextResponse.json({ success: true, db })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error en admin' }, { status: 500 })
  }
}
