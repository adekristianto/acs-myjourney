// src/pelayanan/NamaPicker.jsx — ketik nama. Kalau cocok dengan jemaat ACS, ketuk untuk memilih.
// Kalau tidak dipilih, nama yang diketik langsung dipakai (tamu / bukan jemaat). Tidak perlu tombol tambahan.
import { useMemo, useState } from 'react'
import { inputCls } from './ui'

export default function NamaPicker({ list = [], value, onChange, allowFree = true, placeholder = 'Ketik nama…' }) {
  // value: { id, nama } — id null = bukan jemaat / tamu (nama diketik)
  const [q, setQ] = useState(value && !value.id ? value.nama || '' : '')
  const hasil = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    return list.filter(x => x.nama.toLowerCase().includes(s)).slice(0, 6)
  }, [q, list])

  if (value?.id) return (
    <div className="flex items-center gap-2">
      <span className="flex-1 text-[16px] font-medium">{value.nama}
        <span className="ml-2 text-[12px] text-[#34C759]">✓ jemaat ACS</span></span>
      <button type="button" className="text-[14px] text-[#FF8A00]" onClick={() => { onChange(null); setQ('') }}>Ganti</button>
    </div>
  )

  function ketik(t) {
    setQ(t)
    onChange(allowFree && t.trim() ? { id: null, nama: t.trim() } : null)
  }
  const persis = hasil.find(x => x.nama.toLowerCase() === q.trim().toLowerCase())
  return (
    <div>
      <input className={inputCls} value={q} onChange={e => ketik(e.target.value)} placeholder={placeholder} />
      {hasil.length > 0 && (
        <div className="mt-2 rounded-xl border border-black/10 dark:border-white/10 overflow-hidden">
          {hasil.map(x => (
            <button key={x.id} type="button" onClick={() => onChange({ id: x.id, nama: x.nama })}
              className="w-full text-left px-3 py-2.5 text-[15px] border-b last:border-b-0 border-black/5 dark:border-white/5">
              {x.nama} {x.komsel && <span className="text-[12px] text-gray-500">· {x.komsel}</span>}
            </button>
          ))}
        </div>
      )}
      {allowFree && q.trim().length >= 2 && !persis && (
        <p className="mt-1.5 text-[13px] text-gray-500">{hasil.length ? 'Ketuk nama di atas kalau jemaat ACS. ' : ''}Kalau tidak, "{q.trim()}" dicatat sebagai tamu / bukan jemaat.</p>
      )}
    </div>
  )
}
