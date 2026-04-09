'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'
import StatusBadge from '@/components/StatusBadge'

type Client = {
  id: number; name: string; industry: string; sales_pic: string
  formed: boolean; sosmed: boolean; start_services: string; end_services: string
  goes_to_analis: boolean; monthly_incl: number
}

export default function AnalisServicesPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterService, setFilterService] = useState<'all'|'formed'|'sosmed'|'both'>('all')
  const [notes, setNotes] = useState<Record<number, string>>({})
  const [editingNote, setEditingNote] = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/clients')
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d)) setClients(d.filter((c: Client) => c.goes_to_analis))
        setLoading(false)
      })
  }, [])

  const filtered = clients.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      filterService === 'all' ? true :
      filterService === 'formed' ? (c.formed && !c.sosmed) :
      filterService === 'sosmed'  ? (!c.formed && c.sosmed) :
      (c.formed && c.sosmed)
    return matchSearch && matchFilter
  })

  const countFormed = clients.filter(c => c.formed).length
  const countSosmed = clients.filter(c => c.sosmed).length
  const countBoth   = clients.filter(c => c.formed && c.sosmed).length

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Detail Layanan</h1>
          <p className="text-sm text-gray-500 mt-1">
            Hanya klien dengan Formed atau Sosmed Monitoring · {clients.length} klien
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total klien Analis', value: clients.length, color: 'text-orange-600' },
            { label: 'Formed Monitoring', value: countFormed, color: 'text-blue-600' },
            { label: 'Sosmed Monitoring', value: countSosmed, color: 'text-purple-600' },
            { label: 'Keduanya', value: countBoth, color: 'text-teal-600' },
          ].map((s,i) => (
            <div key={i} className="card p-4">
              <p className="text-xs text-gray-400 mb-1">{s.label}</p>
              <p className={`text-2xl font-semibold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card p-4 mb-4 flex gap-3 flex-wrap">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama klien..."
            className="input max-w-xs"
          />
          <div className="flex gap-2">
            {([
              ['all','Semua'],
              ['formed','Formed saja'],
              ['sosmed','Sosmed saja'],
              ['both','Keduanya'],
            ] as const).map(([v,label]) => (
              <button
                key={v}
                onClick={() => setFilterService(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  filterService === v
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs text-gray-400 self-center ml-auto">{filtered.length} hasil</span>
        </div>

        {/* Cards grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_,i) => (
              <div key={i} className="card p-5 animate-pulse space-y-3">
                <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                <div className="h-3 bg-gray-100 rounded w-1/2"></div>
                <div className="flex gap-2 mt-2">
                  <div className="h-6 bg-gray-100 rounded w-20"></div>
                  <div className="h-6 bg-gray-100 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(c => (
              <div key={c.id} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{c.name}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{c.industry || '—'} · {c.sales_pic || '—'}</p>
                  </div>
                  <StatusBadge endDate={c.end_services} />
                </div>

                {/* Service badges */}
                <div className="flex gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    c.formed ? 'bg-blue-50 text-blue-700' : 'bg-gray-50 text-gray-300'
                  }`}>
                    {c.formed ? '✓' : '✗'} Formed
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    c.sosmed ? 'bg-purple-50 text-purple-700' : 'bg-gray-50 text-gray-300'
                  }`}>
                    {c.sosmed ? '✓' : '✗'} Sosmed
                  </span>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-3">
                  <div>
                    <span className="text-gray-400">Start </span>
                    {c.start_services ? new Date(c.start_services).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'}) : '—'}
                  </div>
                  <div>
                    <span className="text-gray-400">End </span>
                    {c.end_services ? new Date(c.end_services).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'}) : '—'}
                  </div>
                </div>

                {/* Analis notes */}
                {editingNote === c.id ? (
                  <div className="mt-2">
                    <textarea
                      value={notes[c.id] || ''}
                      onChange={e => setNotes(n => ({ ...n, [c.id]: e.target.value }))}
                      placeholder="Catatan analis (jam monitoring, jadwal report, dll)..."
                      rows={3}
                      className="input text-xs resize-none"
                    />
                    <button
                      onClick={() => setEditingNote(null)}
                      className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Simpan catatan
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => setEditingNote(c.id)}
                    className="mt-2 min-h-[36px] text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded p-2 cursor-pointer border border-dashed border-gray-100 hover:border-gray-200 transition-colors"
                  >
                    {notes[c.id] || '+ Tambah catatan analis...'}
                  </div>
                )}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-3 text-center py-12 text-gray-400 text-sm">
                Tidak ada klien ditemukan
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
