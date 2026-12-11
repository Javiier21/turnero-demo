import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/jsonDb'
import { addMinutes, format, parse, isAfter, isBefore, addDays, startOfDay } from 'date-fns'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const barberId = searchParams.get('barberId')
  const serviceId = searchParams.get('serviceId')
  const dateStr = searchParams.get('date') // YYYY-MM-DD

  if (!serviceId || !dateStr) {
    return NextResponse.json({ error: 'Faltan parámetros serviceId o date' }, { status: 400 })
  }

  const db = getDb()
  const service = db.services.find(s => s.id === serviceId)
  if (!service) {
    return NextResponse.json({ error: 'Servicio no encontrado' }, { status: 404 })
  }

  const duration = service.durationMin
  const targetDate = parse(dateStr, 'yyyy-MM-dd', new Date())
  const dayOfWeek = targetDate.getDay() // 0 = Sun, 1 = Mon ... 6 = Sat

  // Determine eligible barbers
  let eligibleBarbers = db.barbers.filter(b => b.active && b.serviceIds.includes(serviceId))
  if (barberId && barberId !== 'any') {
    eligibleBarbers = eligibleBarbers.filter(b => b.id === barberId)
  }

  if (eligibleBarbers.length === 0) {
    return NextResponse.json({ slots: [] })
  }

  // Generate slots between 09:00 and 19:00 with break 13:00 to 14:00
  const slotsMap = new Set<string>() // "HH:mm"

  // Standard working hours: 09:00 to 19:00, break 13:00 to 14:00
  const workStartMin = 9 * 60
  const workEndMin = 19 * 60
  const breakStartMin = 13 * 60
  const breakEndMin = 14 * 60

  // Check existing bookings for eligible barbers on this date
  const dateStart = startOfDay(targetDate).toISOString()
  const dateEnd = addDays(startOfDay(targetDate), 1).toISOString()

  for (const barber of eligibleBarbers) {
    // Get bookings for this barber on this date that are confirmed or pending (not expired/cancelled)
    const barberBookings = db.bookings.filter(b => {
      if (b.barberId !== barber.id) return false
      if (b.status === 'CANCELLED') return false
      if (b.paymentStatus === 'EXPIRED' || b.paymentStatus === 'REJECTED') return false

      const bDate = new Date(b.date)
      const bDateStr = format(bDate, 'yyyy-MM-dd')
      return bDateStr === dateStr
    })

    // Generate time slots every 30 minutes
    let currentMin = workStartMin
    while (currentMin + duration <= workEndMin) {
      // Check if slot falls in break
      const slotStart = currentMin
      const slotEnd = currentMin + duration

      const overlapsBreak = (slotStart < breakEndMin && slotEnd > breakStartMin)

      if (!overlapsBreak) {
        // Check overlap with existing bookings
        let hasConflict = false
        for (const bk of barberBookings) {
          const bkDate = new Date(bk.date)
          const bkStartMin = bkDate.getHours() * 60 + bkDate.getMinutes()
          const bkEndMin = bkStartMin + bk.serviceDuration

          if (slotStart < bkEndMin && slotEnd > bkStartMin) {
            hasConflict = true
            break
          }
        }

        if (!hasConflict) {
          const hours = Math.floor(currentMin / 60).toString().padStart(2, '0')
          const mins = (currentMin % 60).toString().padStart(2, '0')
          slotsMap.add(`${hours}:${mins}`)
        }
      }

      currentMin += 30 // step
    }
  }

  const sortedSlots = Array.from(slotsMap).sort()
  return NextResponse.json({ slots: sortedSlots })
}
