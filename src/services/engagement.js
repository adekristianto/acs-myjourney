// src/services/engagement.js — poin, berbagi, goal, lapor sakit. Mengembalikan { data, error }, tidak pernah throw.
import { supabase } from '../supabaseClient'
const safe = async (fn) => { try { return await fn() } catch (error) { return { data: null, error } } }

export const SUMBER = {
  jurnal: 'Jurnal', jurnal4: 'Bonus 4/4', streak: 'Bonus streak', goal: 'Goal', hadir_minggu: 'Ibadah Minggu',
  hadir_pekerja: 'Meeting Pekerja', hadir_devotion: 'Morning Devotion', komsel: 'Komsel', tepat_waktu: 'Tepat waktu', share: 'Berbagi ACS',
}

export const CARA_POIN = [
  ['Isi 1 dimensi jurnal', '5', 'maks. 20 per hari'], ['Lengkap 4/4 dalam sehari', '+10', ''],
  ['Pasang goal per dimensi', '10', 'sekali per dimensi'], ['Hadir ibadah Minggu', '20', 'scan / tap'],
  ['Hadir komsel', '20', 'dicatat ketua'], ['Hadir Meeting Pekerja', '20', ''],
  ['Pekerja datang sebelum call time', '+15', ''], ['Morning Devotion', '10', ''],
  ['Berbagi ACS', '15', 'hari Minggu · hari lain 5'], ['Streak 4/4: 7 · 21 · 40 hari', '25 · 75 · 150', 'Minggu tidak memutus'],
]

export const getMyPoints = () => safe(async () => {
  const { data, error } = await supabase.rpc('my_points')
  return { data, error }
})

// Papan Mayor kelima komsel (hanya admin & gembala 'Semua'; lainnya mendapat null)
export const getPapanSemua = () => safe(async () => {
  const { data, error } = await supabase.rpc('papan_semua_komsel')
  return { data, error }
})

export const shareAcs = () => safe(async () => {
  const { data, error } = await supabase.rpc('share_acs')
  return { data, error }
})

// Goal terbaru per dimensi
export const getGoalsLatest = (id) => safe(async () => {
  const { data, error } = await supabase
    .from('goals')
    .select('dimension_type, target, created_at') // ✅ DIPERBAIKI
    .eq('jemaat_id', id)
    .order('created_at', { ascending: false })
  const latest = {}
  ;(data || []).forEach(g => { 
    if (!latest[g.dimension_type]) latest[g.dimension_type] = g // ✅ DIPERBAIKI
  })
  return { data: latest, error }
})

export const addGoal = (id, dimension, text) => safe(async () => {
  const { data, error } = await supabase
    .from('goals')
    .insert({ 
      jemaat_id: id, 
      dimension_type: dimension, // ✅ DIPERBAIKI
      target: text.trim()        // ✅ DIPERBAIKI
    })
    .select()
    .maybeSingle()
  return { data, error }
})

// Lapor sakit
export const laporSakit = ({ pelaporId, untukNama, diriSendiri, komsel, catatan }) => safe(async () => {
  const { data, error } = await supabase.from('laporan_sakit')
    .insert({ pelapor_id: pelaporId, untuk_nama: untukNama.trim(), diri_sendiri: !!diriSendiri, komsel: komsel || null, catatan: (catatan || '').trim() || null })
    .select().maybeSingle()
  return { data, error }
})

export const listSakitBaru = () => safe(async () => {
  const { data, error } = await supabase.from('laporan_sakit').select('*').eq('status', 'baru').order('created_at', { ascending: false }).limit(20)
  return { data: data || [], error }
})

export const tandaiDitangani = (rowId, userId) => safe(async () => {
  const { error } = await supabase.from('laporan_sakit').update({ status: 'ditangani', ditangani_oleh: userId }).eq('id', rowId)
  return { data: null, error }
})