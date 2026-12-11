'use client'

import { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, Users, Scissors, Settings, DollarSign, CheckCircle2, XCircle, Clock, Plus, ArrowLeft, Trash2, Edit3 } from 'lucide-react'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'bookings' | 'barbers' | 'services' | 'settings'>('bookings')
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Service modal/form state
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false)
  const [serviceForm, setServiceForm] = useState({ id: '', name: '', description: '', durationMin: 30, price: 5000 })

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<any>(null)

  const loadData = () => {
    fetch('/api/admin')
      .then(res => res.json())
      .then(d => {
        setData(d)
        setSettingsForm(d.settings)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/admin', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: settingsForm }),
    })
    if (res.ok) {
      alert('Configuración guardada exitosamente')
      loadData()
    }
  }

  const handleUpdateBookingStatus = async (bookingId: string, status: string, paymentStatus?: string) => {
    const res = await fetch('/api/admin', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingStatus: { bookingId, status, paymentStatus } }),
    })
    if (res.ok) loadData()
  }

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/admin', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service: serviceForm }),
    })
    if (res.ok) {
      setIsServiceModalOpen(false)
      setServiceForm({ id: '', name: '', description: '', durationMin: 30, price: 5000 })
      loadData()
    }
  }

  const handleDeleteService = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este servicio?')) return
    const res = await fetch('/api/admin', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service: {}, deleteServiceId: id }),
    })
    if (res.ok) loadData()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <span className="animate-pulse">Cargando panel de administración...</span>
      </div>
    )
  }

  const bookings = data?.bookings || []
  const barbers = data?.barbers || []
  const services = data?.services || []

  const totalRevenue = bookings
    .filter((b: any) => b.paymentStatus === 'APPROVED')
    .reduce((acc: number, b: any) => acc + b.servicePrice, 0)

  const todayStr = new Date().toISOString().split('T')[0]
  const todayBookings = bookings.filter((b: any) => b.date.startsWith(todayStr))

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 p-6 flex flex-col justify-between hidden sm:flex">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black text-xl">
              BN
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight">{data?.settings?.barbershopName}</h1>
              <span className="text-xs text-amber-400 font-medium">Panel Privado</span>
            </div>
          </div>

          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === 'bookings' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <CalendarIcon className="w-4 h-4" /> Agenda y Turnos
            </button>
            <button
              onClick={() => setActiveTab('barbers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === 'barbers' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Users className="w-4 h-4" /> Barberos
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === 'services' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Scissors className="w-4 h-4" /> Servicios
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === 'settings' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4" /> Configuración
            </button>
          </nav>
        </div>

        <div>
          <a
            href="/"
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition px-3 py-2"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al sitio público
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
            <span className="text-xs text-slate-400 font-medium">Turnos Hoy</span>
            <h3 className="text-2xl font-bold text-white mt-1">{todayBookings.length}</h3>
          </div>
          <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
            <span className="text-xs text-slate-400 font-medium">Ingresos Totales (Pagados)</span>
            <h3 className="text-2xl font-bold text-amber-400 mt-1">${totalRevenue.toLocaleString('es-AR')}</h3>
          </div>
          <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
            <span className="text-xs text-slate-400 font-medium">Total Reservas</span>
            <h3 className="text-2xl font-bold text-white mt-1">{bookings.length}</h3>
          </div>
        </div>

        {/* TAB 1: BOOKINGS */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Agenda y Reservas</h2>
              <p className="text-sm text-slate-400">Listado completo de turnos agendados y su estado de pago.</p>
            </div>

            <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase text-xs tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-4">Código</th>
                      <th className="p-4">Cliente</th>
                      <th className="p-4">Servicio / Barbero</th>
                      <th className="p-4">Fecha y Hora</th>
                      <th className="p-4">Pago</th>
                      <th className="p-4">Estado</th>
                      <th className="p-4">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {bookings.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-6 text-center text-slate-400">No hay reservas registradas.</td>
                      </tr>
                    ) : (
                      bookings.map((bk: any) => (
                        <tr key={bk.id} className="hover:bg-slate-900/40 transition">
                          <td className="p-4 font-mono font-bold text-amber-400">{bk.code}</td>
                          <td className="p-4">
                            <div className="font-medium text-white">{bk.clientName}</div>
                            <div className="text-xs text-slate-400">{bk.clientPhone}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium text-white">{bk.serviceName}</div>
                            <div className="text-xs text-slate-400">Barbero: {bk.barberName}</div>
                          </td>
                          <td className="p-4 text-slate-300">
                            {new Date(bk.date).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              bk.paymentStatus === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              bk.paymentStatus === 'REJECTED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                              'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>
                              {bk.paymentStatus}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              bk.status === 'CONFIRMED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              bk.status === 'CANCELLED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                              'bg-slate-800 text-slate-300'
                            }`}>
                              {bk.status}
                            </span>
                          </td>
                          <td className="p-4 flex items-center gap-2">
                            {bk.status !== 'CONFIRMED' && (
                              <button
                                onClick={() => handleUpdateBookingStatus(bk.id, 'CONFIRMED', 'APPROVED')}
                                className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition"
                                title="Confirmar y Aprobar"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            )}
                            {bk.status !== 'CANCELLED' && (
                              <button
                                onClick={() => handleUpdateBookingStatus(bk.id, 'CANCELLED', 'REJECTED')}
                                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition"
                                title="Cancelar"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BARBERS */}
        {activeTab === 'barbers' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Profesionales (Barberos)</h2>
              <p className="text-sm text-slate-400">Gestión de equipo y especialidades.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {barbers.map((barber: any) => (
                <div key={barber.id} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <img src={barber.photoUrl} alt={barber.name} className="w-20 h-20 rounded-full object-cover border border-slate-700 mx-auto" />
                  <div className="text-center">
                    <h3 className="font-bold text-white">{barber.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{barber.specialties}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                    <span>Estado: Activo</span>
                    <span className="text-amber-400 font-semibold">Editar</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SERVICES */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Servicios y Precios</h2>
                <p className="text-sm text-slate-400">Creá, modificá o eliminá servicios de la barbería.</p>
              </div>
              <button
                onClick={() => {
                  setServiceForm({ id: '', name: '', description: '', durationMin: 30, price: 5000 })
                  setIsServiceModalOpen(true)
                }}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl transition text-sm flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Nuevo Servicio
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {services.map((service: any) => (
                <div key={service.id} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-white">{service.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{service.description}</p>
                  </div>
                  <div className="space-y-3 pt-3 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-500" /> {service.durationMin} mins</span>
                      <span className="text-lg font-bold text-amber-400">${service.price.toLocaleString('es-AR')}</span>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => {
                          setServiceForm(service)
                          setIsServiceModalOpen(true)
                        }}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-800"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Editar
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-rose-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Service Modal Form */}
            {isServiceModalOpen && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl max-w-md w-full space-y-4">
                  <h3 className="text-lg font-bold text-white">
                    {serviceForm.id ? 'Editar Servicio' : 'Nuevo Servicio'}
                  </h3>
                  <form onSubmit={handleSaveService} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Nombre</label>
                      <input
                        type="text"
                        required
                        value={serviceForm.name}
                        onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Descripción</label>
                      <textarea
                        required
                        rows={2}
                        value={serviceForm.description}
                        onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Duración (minutos)</label>
                        <input
                          type="number"
                          required
                          min={5}
                          step={5}
                          value={serviceForm.durationMin}
                          onChange={e => setServiceForm({ ...serviceForm, durationMin: Number(e.target.value) })}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Precio ($ARS)</label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={serviceForm.price}
                          onChange={e => setServiceForm({ ...serviceForm, price: Number(e.target.value) })}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setIsServiceModalOpen(false)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-4 py-2.5 rounded-xl text-sm transition"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm transition"
                      >
                        Guardar
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SETTINGS */}
        {activeTab === 'settings' && settingsForm && (
          <div className="space-y-6 max-w-xl">
            <div>
              <h2 className="text-2xl font-bold text-white">Configuración General</h2>
              <p className="text-sm text-slate-400">Personalizá los datos de la barbería.</p>
            </div>

            <form onSubmit={handleUpdateSettings} className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nombre de la Barbería</label>
                <input
                  type="text"
                  value={settingsForm.barbershopName}
                  onChange={e => setSettingsForm({ ...settingsForm, barbershopName: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Dirección</label>
                <input
                  type="text"
                  value={settingsForm.address}
                  onChange={e => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">WhatsApp de contacto</label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={e => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500 text-sm"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3 rounded-xl transition text-sm"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}
