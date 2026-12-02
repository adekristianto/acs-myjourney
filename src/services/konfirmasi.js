// src/services/konfirmasi.js — konfirmasi hadir kegiatan wajib. Mengembalikan { data, error }.
import { supabase } from '../supabaseClient'
const safe = async (fn) => { try { return await fn() } catch (error) { return { data: null, error } } }

export const myUndangan = () => safe(async () => {
  const { data, error } = await supabase.rpc('my_undangan')
  return { data: data || [], error }
})

export const jawabUndangan = (acaraId, jawaban, alasan = null) => safe(async () => {
  const { data, error } = await supabase.rpc('jawab_undangan', { p_acara: acaraId, p_jawaban: jawaban, p_alasan: alasan })
  return { data, error }
})

export const rekapAcara = (acaraId) => safe(async () => {
  const { data, error } = await supabase.rpc('admin_rekap_acara', { p_acara: acaraId })
  return { data: data || [], error }
})

export const KATEGORI = {
  hadir: { label: 'Hadir', icon: '✅', color: 'text-[#34C759]' },
  izin: { label: 'Izin', icon: '📝', color: 'text-[#007AFF]' },
  janji_tidak_datang: { label: 'Bilang hadir, tidak datang', icon: '⚠️', color: 'text-[#FF9500]' },
  tanpa_kabar: { label: 'Tanpa kabar', icon: '❌', color: 'text-[#FF3B30]' },
}
