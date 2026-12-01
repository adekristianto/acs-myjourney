// src/components/Celebrate4.jsx — perayaan saat 4/4 dimensi selesai hari ini (+ tonggak streak)
import { useEffect, useState } from 'react'
import { getTodayWIB } from '../services/database'

const TONGGAK = {
  3: ['Tiga hari berturut-turut!', 'Kebiasaan baik sedang terbentuk.'],
  7: ['Satu minggu penuh!', 'Bonus +25 poin. Tetap setia, sedikit demi sedikit.'],
  21: ['21 hari! Ini sudah jadi kebiasaan.', 'Bonus +75 poin. Luar biasa.'],
  40: ['40 hari. Seperti Musa di gunung.', 'Bonus +150 poin. Teruskan perjalananmu.'],
}

export default function Celebrate4({ dimensions, streak }) {
  const [show, setShow] = useState(false)
  const done = (dimensions || []).filter(d => d.completed).length === 4
  const key = `celebrate4-${getTodayWIB()}`
  useEffect(() => {
    if (!done) return
    try { if (localStorage.getItem(key)) return } catch { /* abaikan */ }
    setShow(true)
  }, [done, key])
  if (!show) return null
  const close = () => { try { localStorage.setItem(key, '1') } catch { /* abaikan */ } setShow(false) }
  const t = TONGGAK[streak]
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6" role="dialog" aria-modal="true" data-testid="celebrate4">
      <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1C1C1E] text-gray-900 dark:text-white p-7 text-center shadow-2xl">
        <div className="mx-auto w-24 h-24 rounded-full border-[6px] border-[#FF8A00] flex items-center justify-center text-[28px] font-bold">4/4</div>
        <h2 className="mt-5 text-[26px] font-bold leading-tight">{t ? t[0] : 'Hari ini lengkap!'}</h2>
        <p className="mt-2 text-[15px] text-gray-600 dark:text-gray-400">{t ? t[1] : 'Akal budi, fisik, rohani, sosial. Kamu bertumbuh seperti Yesus hari ini.'}</p>
        <div className="mt-5 flex justify-center gap-3">
          <span className="rounded-full bg-[#FF8A00]/12 text-[#FF8A00] px-4 py-2 text-[15px] font-bold">+30 poin</span>
          {streak > 0 && <span className="rounded-full bg-black/[0.05] dark:bg-white/[0.08] px-4 py-2 text-[15px] font-bold">🔥 {streak} hari</span>}
        </div>
        <p className="mt-4 text-[13px] text-gray-500">“Yesus makin bertambah besar dan bertambah hikmat-Nya…” Lukas 2:52</p>
        <button onClick={close} className="mt-5 w-full h-[50px] rounded-xl bg-[#FF8A00] text-white text-[17px] font-semibold">Puji Tuhan 🙏</button>
      </div>
    </div>
  )
}
