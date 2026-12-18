// src/components/NotifBell.jsx — lonceng notifikasi di Beranda + daftar pemberitahuan.
// Mengecek setiap 60 detik dan setiap kali aplikasi dibuka lagi.
import { useCallback, useEffect, useState } from 'react'
import { notifJumlah, notifDaftar, notifBaca, setTujuan } from '../services/notif'
import { fmtWaktu } from '../services/pastoral'

function useNotifJumlah() {
  const [n, setN] = useState(0)
  const cek = useCallback(() => { notifJumlah().then(({ data }) => setN(Number(data) || 0)) }, [])
  useEffect(() => {
    cek()
    const t = setInterval(cek, 60000)
    const v = () => { if (document.visibilityState === 'visible') cek() }
    document.addEventListener('visibilitychange', v)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', v) }
  }, [cek])
  return [n, cek]
}

const Bell = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </svg>
)

// onGo(tujuan): dipanggil saat notifikasi diketuk — { layar: 'pelayanan' | 'profil', ... }
export default function NotifBell({ onGo, className = '' }) {
  const [n, cek] = useNotifJumlah()
  const [buka, setBuka] = useState(false)
  return (
    <>
      <button onClick={() => setBuka(true)} className={className + ' relative'} aria-label={`Pemberitahuan${n ? `, ${n} baru` : ''}`}>
        <Bell />
        {n > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF3B30] text-white text-[11px] font-bold flex items-center justify-center">{n > 99 ? '99+' : n}</span>}
      </button>
      {n > 0 && !buka && <NotifBanner n={n} onOpen={() => setBuka(true)} />}
      {buka && <NotifSheet onClose={() => { setBuka(false); cek() }} onGo={t => { setBuka(false); cek(); setTujuan(t); onGo?.(t) }} />}
    </>
  )
}

function NotifBanner({ n, onOpen }) {
  return (
    <button onClick={onOpen} className="fixed left-1/2 -translate-x-1/2 bottom-5 z-40 max-w-[92vw] flex items-center gap-2 px-4 h-[46px] rounded-full bg-[#1C1C1E] text-white text-[15px] font-semibold shadow-lg">
      <span className="text-[17px]">🔔</span> {n} pemberitahuan baru <span className="text-[#FF8A00]">Lihat</span>
    </button>
  )
}

function NotifSheet({ onClose, onGo }) {
  const [rows, setRows] = useState(null)
  useEffect(() => { notifDaftar().then(({ data }) => setRows(data || [])) }, [])
  async function ketuk(r) {
    if (!r.dibaca) await notifBaca(r.id)
    if (r.tujuan) onGo(r.tujuan); else onClose()
  }
  async function bacaSemua() {
    await notifBaca(null)
    setRows(x => (x || []).map(r => ({ ...r, dibaca: true })))
  }
  const ada = (rows || []).some(r => !r.dibaca)
  return (
    <div className="fixed inset-0 z-50 bg-[#F2F2F7] dark:bg-black overflow-y-auto">
      <div className="max-w-lg mx-auto px-4 pb-10">
        <div className="flex items-center justify-between pt-3 h-[44px]">
          <button onClick={onClose} className="text-[17px] text-[#FF8A00]">Tutup</button>
          {ada && <button onClick={bacaSemua} className="text-[15px] text-[#FF8A00]">Tandai semua dibaca</button>}
        </div>
        <h1 className="text-[32px] font-bold tracking-tight mt-1 mb-4">Pemberitahuan</h1>
        {rows === null ? <p className="text-center text-gray-500 mt-8">Memuat…</p> : rows.length === 0 ? (
          <p className="text-center text-gray-500 mt-8">Belum ada pemberitahuan.</p>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] overflow-hidden">
            {rows.map((r, i) => (
              <button key={r.id} onClick={() => ketuk(r)}
                className={`w-full text-left flex gap-3 px-4 py-3 ${i ? 'border-t border-black/[0.08] dark:border-white/[0.1]' : ''} ${r.dibaca ? '' : 'bg-[#FF8A00]/[0.07]'}`}>
                <span className="text-[22px] leading-none mt-0.5">{r.ikon || '🔔'}</span>
                <span className="flex-1 min-w-0">
                  <span className={`block text-[16px] ${r.dibaca ? '' : 'font-semibold'}`}>{r.judul}</span>
                  {r.isi && <span className="block text-[14px] text-gray-600 dark:text-gray-300 line-clamp-2">{r.isi}</span>}
                  <span className="block text-[12px] text-gray-400 mt-0.5">{fmtWaktu(r.dibuat)}</span>
                </span>
                {!r.dibaca && <span className="w-2.5 h-2.5 rounded-full bg-[#FF8A00] mt-2 shrink-0" />}
              </button>
            ))}
          </div>
        )}
        <p className="mt-3 px-2 text-[13px] text-gray-500">Pemberitahuan disimpan 60 hari.</p>
      </div>
    </div>
  )
}
