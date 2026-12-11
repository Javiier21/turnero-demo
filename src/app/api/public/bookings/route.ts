import { NextRequest, NextResponse } from 'next/server'
import { getDb, saveDb, Booking } from '@/lib/jsonDb'
import { parseISO, addMinutes, isBefore } from 'date-fns'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { serviceId, barberId, date, clientName, clientPhone, clientEmail, notes, paymentMethod } = body

    if (!serviceId || !date || !clientName || !clientPhone) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 })
    }

    const db = getDb()
    const service = db.services.find(s => s.id === serviceId)
    if (!service) {
      return NextResponse.json({ error: 'Servicio no encontrado' }, { status: 404 })
    }

    // Resolve barber (if 'any', pick first available)
    let resolvedBarberId = barberId
    let resolvedBarberName = 'Cualquier barbero'

    const eligibleBarbers = db.barbers.filter(b => b.active && b.serviceIds.includes(serviceId))
    if (eligibleBarbers.length === 0) {
      return NextResponse.json({ error: 'No hay barberos disponibles para este servicio' }, { status: 400 })
    }

    if (!resolvedBarberId || resolvedBarberId === 'any') {
      // Find first barber without booking conflict at requested time
      const targetTime = new Date(date).getTime()
      const durationMs = service.durationMin * 60000

      let assigned = false
      for (const barber of eligibleBarbers) {
        const hasConflict = db.bookings.some(b => {
          if (b.barberId !== barber.id || b.status === 'CANCELLED' || b.paymentStatus === 'EXPIRED') return false
          const bStart = new Date(b.date).getTime()
          const bEnd = bStart + b.serviceDuration * 60000
          return targetTime < bEnd && (targetTime + durationMs) > bStart
        })

        if (!hasConflict) {
          resolvedBarberId = barber.id
          resolvedBarberName = barber.name
          assigned = true
          break
        }
      }

      if (!assigned) {
        return NextResponse.json({ error: 'El horario seleccionado ya no está disponible. Por favor elegí otro.' }, { status: 409 })
      }
    } else {
      const bObj = db.barbers.find(b => b.id === resolvedBarberId)
      if (!bObj) {
        return NextResponse.json({ error: 'Barbero no encontrado' }, { status: 404 })
      }
      resolvedBarberName = bObj.name

      // Revalidate conflict for specific barber
      const targetTime = new Date(date).getTime()
      const durationMs = service.durationMin * 60000
      const hasConflict = db.bookings.some(b => {
        if (b.barberId !== resolvedBarberId || b.status === 'CANCELLED' || b.paymentStatus === 'EXPIRED') return false
        const bStart = new Date(b.date).getTime()
        const bEnd = bStart + b.serviceDuration * 60000
        return targetTime < bEnd && (targetTime + durationMs) > bStart
      })

      if (hasConflict) {
        return NextResponse.json({ error: 'El horario seleccionado ya fue reservado. Por favor elegí otro.' }, { status: 409 })
      }
    }

    const code = `DEMO-${Math.floor(1000 + Math.random() * 9000)}`
    const expiresAt = new Date(Date.now() + 10 * 60000).toISOString() // 10 minutes temporary hold

    const newBooking: Booking = {
      id: `bk-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      code,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.price,
      serviceDuration: service.durationMin,
      barberId: resolvedBarberId,
      barberName: resolvedBarberName,
      date,
      clientName,
      clientPhone,
      clientEmail,
      notes,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      paymentMethod: paymentMethod || 'ONLINE',
      whatsappStatus: 'PENDING',
      expiresAt,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    db.bookings.push(newBooking)
    saveDb(db)

    // Return init preference / payment checkout link simulation
    return NextResponse.json({
      success: true,
      bookingId: newBooking.id,
      code: newBooking.code,
      initPoint: `/checkout/pay?bookingId=${newBooking.id}`,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error al crear la reserva' }, { status: 500 })
  }
}
