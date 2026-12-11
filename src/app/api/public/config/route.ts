import { NextResponse } from 'next/server'
import { getDb } from '@/lib/jsonDb'

export async function GET() {
  const db = getDb()
  return NextResponse.json({
    settings: db.settings,
    services: db.services.filter(s => s.active),
    barbers: db.barbers.filter(b => b.active),
  })
}
