'use client'

import { useState, useEffect } from 'react'
import { Scissors, Calendar, User, Clock, CheckCircle, ShieldCheck, Phone, ArrowRight, ArrowLeft, AlertCircle, Sparkles } from 'lucide-react'

export default function ClientBookingFlow() {
  const [step, setStep] = useState(1) // 1: Service, 2: Barber, 3: Date/Time, 4: Data, 5: Payment, 6: Success
  const [config, setConfig] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Selection state
  const [selectedService, setSelectedService] = useState<any>(null)
  const [selectedBarber, setSelectedBarber] = useState<any>(null) // null or 'any' or barber object
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [selectedTime, setSelectedTime] = useState<string>('')

  // Client details
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [clientNotes, setClientNotes] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)

  // Booking result
  const [createdBooking, setCreatedBooking] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Payment simulator state
  const [simulatingPayment, setSimulatingPayment] = useState(false)

  useEffect(() => {
    fetch('/api/public/config')
      .then(res => res.json())
      .then(data => {
        setConfig(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Fetch slots when service, barber and date are selected
  useEffect(() => {
    if (step === 3 && selectedService && selectedDate) {
      const barberId = selectedBarber === 'any' ? 'any' : selectedBarber?.id || 'any'
      fetch(`/api/public/slots?serviceId=${selectedService.id}&barberId=${barberId}&date=${selectedDate}`)
        .then(res => res.json())
        .then(data => {
          setAvailableSlots(data.slots || [])
        })
        .catch(() => setAvailableSlots([]))
    }
  }, [step, selectedService, selectedBarber, selectedDate])

  const handleCreateBooking = async () => {
    setSubmitting(true)
    setErrorMsg('')
    try {
      const dateTimeIso = `${selectedDate}T${selectedTime}:00.000Z`
      const res = await fetch('/api/public/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: selectedService.id,
          barberId: selectedBarber === 'any' ? 'any' : selectedBarber.id,
          date: dateTimeIso,
          clientName,
          clientPhone,
          clientEmail,
          notes: clientNotes,
          paymentMethod: 'ONLINE',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error al reservar')

      setCreatedBooking(data)
      setStep(5) // Go to payment simulation step
    } catch (e: any) {
      setErrorMsg(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSimulatePayment = async (action: 'APPROVE' | 'REJECT') => {
    setSimulatingPayment(true)
    try {
      const res = await fetch('/api/payments/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: createdBooking.bookingId,
          action: action === 'APPROVE' ? 'APPROVE' : 'REJECT',
        }),
      })
      const data = await res.json()
      if (action === 'APPROVE') {
        setStep(6) // Success confirmation
      } else {
        setErrorMsg('Pago rechazado o cancelado. Podés reintentar.')
        setStep(5)
      }
    } catch (e: any) {
      setErrorMsg('Error al procesar simulación de pago')
    } finally {
      setSimulatingPayment(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex items-center gap-3 animate-pulse">
          <Scissors className="w-8 h-8 text-amber-500 animate-spin" />
          <span className="text-xl font-medium">Cargando Barbería Norte...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-amber-500/20">
              BN
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">{config?.settings?.barbershopName || 'Barbería Norte'}</h1>
              <p className="text-xs text-slate-400">{config?.settings?.address}</p>
            </div>
          </div>
          <a
            href="/admin"
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium px-3 py-2 rounded-lg transition"
          >
            Panel Admin
          </a>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-slate-950 border-b border-slate-800/60 py-3 px-4">
        <div className="max-w-xl mx-auto flex items-center justify-between text-xs font-medium text-slate-400">
          <span className={step >= 1 ? 'text-amber-400 font-bold' : ''}>1. Servicio</span>
          <span>→</span>
          <span className={step >= 2 ? 'text-amber-400 font-bold' : ''}>2. Barbero</span>
          <span>→</span>
          <span className={step >= 3 ? 'text-amber-400 font-bold' : ''}>3. Horario</span>
          <span>→</span>
          <span className={step >= 4 ? 'text-amber-400 font-bold' : ''}>4. Datos</span>
          <span>→</span>
          <span className={step >= 5 ? 'text-amber-400 font-bold' : ''}>5. Pago</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-6">
        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-3 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: SERVICES */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Elegí tu servicio</h2>
              <p className="text-sm text-slate-400 mt-1">Seleccioná el tratamiento que deseas realizarte.</p>
            </div>

            <div className="grid gap-4">
              {config?.services?.map((service: any) => (
                <div
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className={`p-5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                    selectedService?.id === service.id
                      ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/10'
                      : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-1">
                    <h3 className="font-semibold text-lg text-white">{service.name}</h3>
                    <p className="text-sm text-slate-400 max-w-md">{service.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-500" /> {service.durationMin} mins</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold text-amber-400">${service.price.toLocaleString('es-AR')}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-4">
              <button
                disabled={!selectedService}
                onClick={() => setStep(2)}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:hover:bg-amber-500 text-slate-950 font-bold px-6 py-3 rounded-xl transition flex items-center gap-2"
              >
                Continuar <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: BARBER */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Elegí tu barbero</h2>
              <p className="text-sm text-slate-400 mt-1">Seleccioná a tu profesional de confianza o asignación automática.</p>
            </div>

            <div className="grid gap-4">
              {/* Any barber option */}
              <div
                onClick={() => setSelectedBarber('any')}
                className={`p-4 rounded-2xl border transition cursor-pointer flex items-center gap-4 ${
                  selectedBarber === 'any'
                    ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-amber-500 font-bold text-xl">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Cualquier barbero disponible</h3>
                  <p className="text-xs text-slate-400">Te asignamos el primer profesional libre en el horario elegido.</p>
                </div>
              </div>

              {config?.barbers?.map((barber: any) => (
                <div
                  key={barber.id}
                  onClick={() => setSelectedBarber(barber)}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex items-center gap-4 ${
                    selectedBarber?.id === barber.id
                      ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/10'
                      : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <img src={barber.photoUrl} alt={barber.name} className="w-14 h-14 rounded-full object-cover border border-slate-700" />
                  <div>
                    <h3 className="font-semibold text-white">{barber.name}</h3>
                    <p className="text-xs text-slate-400">{barber.specialties}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setStep(1)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-6 py-3 rounded-xl transition flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Atrás
              </button>
              <button
                disabled={!selectedBarber}
                onClick={() => setStep(3)}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold px-6 py-3 rounded-xl transition flex items-center gap-2"
              >
                Continuar <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: DATE & TIME */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Fecha y horario</h2>
              <p className="text-sm text-slate-400 mt-1">Elegí el día y el turno disponible que mejor te quede.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Seleccioná un día (Próximos 14 días)</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {Array.from({ length: 14 }).map((_, i) => {
                    const d = new Date()
                    d.setDate(d.getDate() + i)
                    const dateStr = d.toISOString().split('T')[0]
                    const dayName = d.toLocaleDateString('es-AR', { weekday: 'short' })
                    const dayNum = d.getDate()
                    const monthName = d.toLocaleDateString('es-AR', { month: 'short' })
                    const isSelected = selectedDate === dateStr

                    return (
                      <button
                        key={dateStr}
                        onClick={() => {
                          setSelectedDate(dateStr)
                          setSelectedTime('')
                        }}
                        className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-lg shadow-amber-500/20'
                            : 'bg-slate-950/50 text-slate-200 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <span className={`text-xs font-medium uppercase ${isSelected ? 'text-slate-900' : 'text-slate-400'}`}>{dayName}</span>
                        <div className="my-1">
                          <span className="text-xl font-bold">{dayNum}</span>
                          <span className={`text-xs ml-1 uppercase ${isSelected ? 'text-slate-900' : 'text-slate-400'}`}>{monthName}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {selectedDate && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Horarios disponibles</label>
                  {availableSlots.length === 0 ? (
                    <p className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl">
                      No hay horarios disponibles para esta fecha. Probá con otro día o barbero.
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {availableSlots.map(slot => (
                        <button
                          key={slot}
                          onClick={() => setSelectedTime(slot)}
                          className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition border ${
                            selectedTime === slot
                              ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-lg shadow-amber-500/20'
                              : 'bg-slate-950/50 text-slate-200 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setStep(2)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-6 py-3 rounded-xl transition flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Atrás
              </button>
              <button
                disabled={!selectedDate || !selectedTime}
                onClick={() => setStep(4)}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold px-6 py-3 rounded-xl transition flex items-center gap-2"
              >
                Continuar <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: CLIENT DATA */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Tus datos</h2>
              <p className="text-sm text-slate-400 mt-1">Ingresá tu información para recibir la confirmación por WhatsApp.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nombre y apellido *</label>
                <input
                  type="text"
                  placeholder="Ej. Juan Pérez"
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">WhatsApp con código de país *</label>
                <input
                  type="text"
                  placeholder="Ej. +5491112345678"
                  value={clientPhone}
                  onChange={e => setClientPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email (opcional)</label>
                <input
                  type="email"
                  placeholder="Ej. juan@example.com"
                  value={clientEmail}
                  onChange={e => setClientEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Observaciones (opcional)</label>
                <textarea
                  placeholder="Algún detalle para el barbero..."
                  value={clientNotes}
                  onChange={e => setClientNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Resumen del turno</h4>
                <div className="text-sm space-y-1 text-slate-300">
                  <p><span className="text-slate-400">Servicio:</span> {selectedService?.name} (${selectedService?.price.toLocaleString('es-AR')})</p>
                  <p><span className="text-slate-400">Barbero:</span> {selectedBarber === 'any' ? 'Cualquier barbero disponible' : selectedBarber?.name}</p>
                  <p><span className="text-slate-400">Fecha y hora:</span> {selectedDate} a las {selectedTime} hs</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={acceptTerms}
                  onChange={e => setAcceptTerms(e.target.checked)}
                  className="mt-1 rounded bg-slate-950 border-slate-800 text-amber-500 focus:ring-amber-500"
                />
                <label htmlFor="terms" className="text-xs text-slate-400">
                  Acepto las condiciones de reserva, política de cancelación y doy mi consentimiento para recibir la confirmación y recordatorios por WhatsApp.
                </label>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setStep(3)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-6 py-3 rounded-xl transition flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Atrás
              </button>
              <button
                disabled={!clientName || !clientPhone || !acceptTerms || submitting}
                onClick={handleCreateBooking}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold px-6 py-3 rounded-xl transition flex items-center gap-2"
              >
                {submitting ? 'Bloqueando turno...' : 'Ir a Pagar'} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: PAYMENT SIMULATOR */}
        {step === 5 && (
          <div className="space-y-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Pasarela de Pago (Modo Demo)</h2>
              <p className="text-sm text-slate-400 mt-1">El turno ha sido bloqueado temporalmente por 10 minutos. Completá el pago para confirmarlo.</p>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-left space-y-3 max-w-md mx-auto">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Código de reserva:</span>
                <span className="font-mono text-amber-400 font-bold">{createdBooking?.code}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Servicio:</span>
                <span className="text-white">{selectedService?.name}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-slate-800 pt-3">
                <span className="text-slate-300 font-semibold">Total a abonar:</span>
                <span className="text-xl font-bold text-amber-400">${selectedService?.price.toLocaleString('es-AR')}</span>
              </div>
            </div>

            <div className="space-y-3 max-w-md mx-auto pt-2">
              <button
                disabled={simulatingPayment}
                onClick={() => handleSimulatePayment('APPROVE')}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-emerald-600/20"
              >
                {simulatingPayment ? 'Procesando...' : 'Simular Pago Aprobado (Mercado Pago)'}
              </button>
              <button
                disabled={simulatingPayment}
                onClick={() => handleSimulatePayment('REJECT')}
                className="w-full bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 font-semibold py-3 rounded-xl transition text-sm"
              >
                Simular Pago Rechazado
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: SUCCESS & WHATSAPP CONFIRMATION */}
        {step === 6 && (
          <div className="space-y-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">¡Turno Confirmado!</h2>
              <p className="text-sm text-slate-400 mt-1">Tu pago fue aprobado exitosamente y la reserva está registrada.</p>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-left space-y-4 max-w-md mx-auto">
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-3 text-emerald-300 text-xs">
                <Phone className="w-5 h-5 flex-shrink-0" />
                <span>Confirmación simulada por WhatsApp (demo) para <strong>{clientPhone}</strong>.</span>
              </div>

              <div className="space-y-2 text-sm pt-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Código:</span>
                  <span className="font-mono font-bold text-amber-400">{createdBooking?.code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Barbería:</span>
                  <span className="text-white">{config?.settings?.barbershopName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Servicio:</span>
                  <span className="text-white">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Fecha y hora:</span>
                  <span className="text-white">{selectedDate} a las {selectedTime} hs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Dirección:</span>
                  <span className="text-white">{config?.settings?.address}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => window.location.reload()}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-6 py-3 rounded-xl transition text-sm"
            >
              Reservar otro turno
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
