// src/components/GoalCard.jsx — Goal Setting per dimensi (Fase 1A). Privat: hanya pemilik yang melihat.
import { useEffect, useState } from 'react'
import { getGoalsLatest, addGoal } from '../services/engagement'
import { useToast } from '../ui/Toast'

const CONTOH = {
  wisdom: 'Contoh: baca 1 bab buku setiap hari',
  physical: 'Contoh: jalan kaki 30 menit, 4x seminggu',
  spiritual: 'Contoh: baca 1 pasal Injil Yohanes setiap pagi',
  social: 'Contoh: menghubungi 1 teman komsel setiap minggu',
}

export default function GoalCard({ dimension, currentUser, lang = 'id' }) {
  const toast = useToast()
  const [goal, setGoal] = useState(null)
  const [edit, setEdit] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!currentUser?.id) return
    getGoalsLatest(currentUser.id).then(({ data }) => { 
      const g = data?.[dimension]; 
      setGoal(g || null); 
      if (!g) setEdit(true) 
    })
  }, [currentUser?.id, dimension])

  async function save() {
    if (!text.trim()) return toast.error(lang === 'id' ? 'Tulis goal-mu dulu.' : 'Write your goal first.')
    setBusy(true)
    try {
      const { data, error } = await addGoal(currentUser.id, dimension, text)
      if (error) return toast.error(lang === 'id' ? 'Gagal menyimpan goal.' : 'Could not save goal.')
      const first = !goal
      setGoal(data); setEdit(false); setText('')
      toast.success(first ? (lang === 'id' ? 'Goal tersimpan · +10 poin' : 'Goal saved · +10 points') : (lang === 'id' ? 'Goal diperbarui' : 'Goal updated'))
    } finally { setBusy(false) }
  }

  return (
    <div className="mb-6 rounded-2xl bg-white dark:bg-[#1C1C1E] p-4" data-testid="goal-card">
      <div className="flex items-center justify-between">
        <p className="text-[13px] uppercase tracking-wide font-semibold text-[#FF8A00]">{lang === 'id' ? 'Goal-ku' : 'My goal'}</p>
        {goal && !edit && <button onClick={() => { setText(goal.target); setEdit(true) }} className="text-[14px] text-[#FF8A00] font-medium">{lang === 'id' ? 'Ubah' : 'Edit'}</button>}
      </div>
      {!edit && goal && <p className="mt-1 text-[17px] font-medium">{goal.target}</p>}
      {edit && (
        <>
          <p className="mt-1 text-[14px] text-gray-500 dark:text-gray-400">{lang === 'id' ? 'Kamu yang memilih targetmu. Bukan disuruh, dipilih.' : 'You choose your own target.'}</p>
          <input value={text} onChange={e => setText(e.target.value)} maxLength={140} placeholder={CONTOH[dimension]}
            className="mt-3 w-full rounded-xl bg-[#F2F2F7] dark:bg-black/40 px-3 py-3 text-[16px] outline-none focus:ring-2 focus:ring-[#FF8A00]/60" />
          <div className="mt-3 flex gap-2">
            {goal && <button onClick={() => setEdit(false)} className="flex-1 h-10 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-[15px] font-semibold">{lang === 'id' ? 'Batal' : 'Cancel'}</button>}
            <button onClick={save} disabled={busy} className="flex-1 h-10 rounded-xl bg-[#FF8A00] text-white text-[15px] font-semibold">{busy ? '…' : (lang === 'id' ? 'Simpan goal' : 'Save goal')}</button>
          </div>
        </>
      )}
    </div>
  )
}