// src/components/SakitCards.jsx — lapor sakit (semua jemaat) + daftar laporan untuk ketua komsel / gembala / admin
import { useEffect, useState } from 'react'
import { laporSakit, listSakitBaru, tandaiDitangani } from '../services/engagement'
import { useToast } from '../ui/Toast'

export function LaporSakitButton({ currentUser }) {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ diri: true, nama: '', catatan: '' })
  const [busy, setBusy] = useState(false)
  async function kirim() {
    const nama = f.diri ? (currentUser?.nama || '') : f.nama
    if (!nama.trim()) return toast.error('Isi nama yang sakit.')
    setBusy(true)
    try {
      const { error } = await laporSakit({ pelaporId: currentUser.id, untukNama: nama, diriSendiri: f.diri, komsel: currentUser?.komsel, catatan: f.catatan })
      if (error) return toast.error('Gagal mengirim. Coba lagi.')
      toast.success('Terkirim. Ketua komsel & gembala akan menghubungi.')
      setOpen(false); setF({ diri: true, nama: '', catatan: '' })
    } finally { setBusy(false) }
  }
  const inp = 'w-full rounded-xl bg-[#F2F2F7] dark:bg-black/40 px-3 py-3 text-[16px] outline-none'
  return (
    <>
      <button onClick={() => setOpen(true)} className="w-full mt-4 flex items-center gap-3 rounded-2xl bg-white dark:bg-[#1C1C1E] px-4 py-3 active:opacity-80" data-testid="lapor-sakit">
        <span className="w-[30px] h-[30px] rounded-[8px] bg-[#FF3B30] text-white flex items-center justify-center text-[16px]">+</span>
        <span className="flex-1 text-left"><span className="block text-[17px] font-medium">Lapor sakit / minta didoakan</span>
          <span className="block text-[13px] text-gray-500 dark:text-gray-400">Langsung ke ketua komsel & gembala</span></span>
        <span className="text-gray-400">›</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 text-gray-900 dark:text-white"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}>
            <h2 className="text-[22px] font-bold">Lapor sakit</h2>
            <div className="mt-4 flex gap-2">
              {[[true, 'Saya sendiri'], [false, 'Orang lain']].map(([v, l]) => (
                <button key={l} onClick={() => setF(x => ({ ...x, diri: v }))} className={`flex-1 h-10 rounded-full text-[15px] font-medium border ${f.diri === v ? 'bg-[#FF8A00] border-[#FF8A00] text-white' : 'border-gray-300 dark:border-[#3A3A3C]'}`}>{l}</button>
              ))}
            </div>
            {!f.diri && <input className={inp + ' mt-3'} placeholder="Nama yang sakit" value={f.nama} onChange={e => setF(x => ({ ...x, nama: e.target.value }))} />}
            <textarea className={inp + ' mt-3'} rows={3} maxLength={500} placeholder="Keterangan singkat (opsional), mis. dirawat di RS…" value={f.catatan} onChange={e => setF(x => ({ ...x, catatan: e.target.value }))} />
            <div className="mt-4 flex gap-2">
              <button onClick={() => setOpen(false)} className="flex-1 h-12 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] font-semibold">Batal</button>
              <button onClick={kirim} disabled={busy} className="flex-1 h-12 rounded-xl bg-[#FF8A00] text-white font-semibold">{busy ? 'Mengirim…' : 'Kirim'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export function SakitListCard({ currentUser }) {
  const toast = useToast()
  const [list, setList] = useState([])
  useEffect(() => { listSakitBaru().then(({ data }) => setList(data)) }, [])
  const others = list.filter(r => r.pelapor_id !== currentUser?.id || !r.diri_sendiri)
  if (!others.length) return null
  async function done(r) {
    const { error } = await tandaiDitangani(r.id, currentUser?.id)
    if (error) return toast.error('Gagal. Coba lagi.')
    setList(l => l.filter(x => x.id !== r.id))
  }
  return (
    <section className="mt-4" data-testid="sakit-list">
      <h2 className="px-4 mb-2 text-[13px] uppercase tracking-wide text-[#FF3B30]">Perlu dikunjungi & didoakan · {others.length}</h2>
      <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] overflow-hidden">
        {others.map((r, i) => (
          <div key={r.id} className={`px-4 py-3 ${i ? 'border-t border-black/[0.08] dark:border-white/[0.1]' : ''}`}>
            <div className="flex items-center gap-2">
              <p className="flex-1 text-[16px] font-semibold">{r.untuk_nama}{r.komsel ? <span className="font-normal text-gray-500"> · {r.komsel}</span> : null}</p>
              <button onClick={() => done(r)} className="text-[13px] font-semibold text-[#34C759]">Sudah ditangani</button>
            </div>
            {r.catatan && <p className="text-[14px] text-gray-600 dark:text-gray-400 mt-0.5">{r.catatan}</p>}
            <p className="text-[12px] text-gray-400 mt-0.5">{new Date(r.created_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
