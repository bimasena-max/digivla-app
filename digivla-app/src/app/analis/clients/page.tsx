'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'
import StatusBadge from '@/components/StatusBadge'

type Client = {id:number;name:string;industry:string;sales_pic:string;formed:boolean;sosmed:boolean;start_services:string;end_services:string}

export default function AnalisClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/clients').then(r=>r.json()).then(d => {
      if(Array.isArray(d)) setClients(d)
      setLoading(false)
    })
  }, [])

  const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Klien Aktif Analis</h1>
          <p className="text-sm text-gray-500 mt-1">
            Filter otomatis: hanya klien dengan Formed atau Sosmed · {clients.length} klien
          </p>
        </div>
        <div className="card p-4 mb-4">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari nama klien..." className="input max-w-xs" />
        </div>
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Klien','Industri','Sales PIC','Formed','Sosmed','Start','End','Status'].map(h=>(
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_,i)=>(
                <tr key={i} className="animate-pulse">
                  {[1,2,3,4,5,6,7,8].map(j=>(<td key={j} className="px-4 py-3"><div className="h-3 bg-gray-100 rounded w-20"></div></td>))}
                </tr>
              )) : filtered.map(c=>(
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900 max-w-[200px]"><p className="truncate">{c.name}</p></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{c.industry||'—'}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{c.sales_pic||'—'}</td>
                  <td className="px-4 py-3 text-center">
                    {c.formed ? <span className="text-blue-600 font-bold">✓</span> : <span className="text-gray-200">✗</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {c.sosmed ? <span className="text-purple-600 font-bold">✓</span> : <span className="text-gray-200">✗</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{c.start_services?new Date(c.start_services).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'2-digit'}):'—'}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{c.end_services?new Date(c.end_services).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'2-digit'}):'—'}</td>
                  <td className="px-4 py-3"><StatusBadge endDate={c.end_services}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
