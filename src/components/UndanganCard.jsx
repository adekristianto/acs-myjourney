// src/components/UndanganCard.jsx — undangan kegiatan wajib di Beranda pekerja: "Saya hadir" / "Berhalangan" (alasan wajib)
import { useEffect, useState } from 'react'
import { myUndangan, jawabUndangan } from '../services/konfirmasi'
import { JENIS } from '../services/absensi'
import { useToast } from '../ui/Toast'

const tgl = (d) => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })

function Satu({ u, onDone }) {
  const toast = useToast()
  const [mode, setMode] = useState(u.jawaban ? 'lihat' : 'pilih')
  const [alasan, setAlasan] = useState(u.alasan || '')
  const [busy, setBusy] = useState(false)

  const kirim = async (jawaban) => {
    if (jawaban === 'izin' && alasan.trim().length < 3) return toast.error('Tulis alasan berhalangan dulu.')
    setBusy(true)
    const { data, error } = await jawabUndangan(u.acara_id, jawaban, jawaban === 'izin' ? alasan.trim() : null)
    setBusy(false)
    if (error || data?.status !== 'ok') {
      return toast.error(data?.status === 'ditutup' ? 'Undangan ini sudah ditutup.' : 'Gagal mengirim. Coba lagi.')
    }
    toast.success(jawaban === 'hadir' ? 'Terima kasih! Sampai jumpa 🙏' : 'Izin tercatat. Terima kasih sudah memberi kabar.')
    setMode('lihat')
    onDone()
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] p-4" data-testid="undangan-card">
      <p className="text-[13px] uppercase tracking-wide font-semibold text-[#FF8A00]">Undangan · wajib</p>
      <p className="mt-1 text-[19px] font-bold">{JENIS[u.jenis]?.label || 'Kegiatan'}</p>
      <p className="text-[15px] text-gray-500 dark:text-gray-400">
        {tgl(u.tanggal)}{u.call_time ? ` · kumpul ${u.call_time.slice(0, 5)}` : ''}
      </p>

      {mode === 'lihat' && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[16px] font-medium">
            {u.jawaban === 'hadir' ? '✅ Kamu akan hadir' : `📝 Berhalangan: ${u.alasan}`}
          </p>
          <button onClick={() => setMode('pilih')} className="text-[15px] text-[#FF8A00] font-medium shrink-0">Ubah</button>
        </div>
      )}

      {mode === 'pilih' && (
        <div className="mt-3 flex gap-2">
          <button disabled={busy} onClick={() => kirim('hadir')}
            className="flex-1 h-11 rounded-xl bg-[#FF8A00] text-white text-[16px] font-semibold disabled:opacity-50">Saya hadir</button>
          <button disabled={busy} onClick={() => setMode('izin')}
            className="flex-1 h-11 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-[16px] font-semibold">Berhalangan</button>
        </div>
      )}

      {mode === 'izin' && (
        <div className="mt-3">
          <textarea rows={2} value={alasan} onChange={e => setAlasan(e.target.value)} maxLength={200} autoFocus
            placeholder="Alasan berhalangan (wajib), mis. sakit, tugas luar kota…"
            className="w-full rounded-xl bg-[#F2F2F7] dark:bg-black/40 px-3 py-3 text-[16px] outline-none focus:ring-2 focus:ring-[#FF8A00]/60" />
          <div className="mt-2 flex gap-2">
            <button onClick={() => setMode(u.jawaban ? 'lihat' : 'pilih')}
              className="flex-1 h-11 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-[16px] font-semibold">Batal</button>
            <button disabled={busy} onClick={() => kirim('izin')}
              className="flex-1 h-11 rounded-xl bg-[#FF8A00] text-white text-[16px] font-semibold disabled:opacity-50">Kirim izin</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function UndanganCard({ currentUser }) {
  const [list, setList] = useState([])
  const load = () => myUndangan().then(({ data }) => setList(data))
  useEffect(() => { if (currentUser?.id) load() }, [currentUser?.id])
  if (!list.length) return null
  return <div className="space-y-3">{list.map(u => <Satu key={u.acara_id} u={u} onDone={load} />)}</div>
}
