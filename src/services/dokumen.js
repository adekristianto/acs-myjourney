// src/services/dokumen.js — Dokumen Gereja (akte baptis, nikah, penyerahan anak, ADC, kematian, cerai)
import { supabase } from '../supabaseClient'

const rpc = async (name, args) => {
  try { const { data, error } = await supabase.rpc(name, args); return { data, error } }
  catch (error) { return { data: null, error } }
}

export const JENIS_DOKUMEN = [
  { value: 'baptis', label: 'Baptisan air', icon: '💧' },
  { value: 'nikah', label: 'Pernikahan', icon: '💍' },
  { value: 'penyerahan_anak', label: 'Penyerahan anak', icon: '👶' },
  { value: 'adc', label: 'Sertifikat ADC / kelas', icon: '🎓' },
  { value: 'kematian', label: 'Kematian', icon: '🕊️' },
  { value: 'lainnya', label: 'Lainnya', icon: '📄' },
  { value: 'cerai', label: 'Perceraian (gembala saja)', icon: '🔒', gembalaSaja: true },
]
export const STATUS_DOK = {
  menunggu: { label: 'Menunggu disetujui', color: '#FF9500' },
  disetujui: { label: 'Disetujui', color: '#34C759' },
  ditolak: { label: 'Ditolak', color: '#FF3B30' },
}
export const jenisDok = (v) => JENIS_DOKUMEN.find(x => x.value === v) || { label: v, icon: '📄' }

export const dokumenSimpan = (p) => rpc('dokumen_simpan', { p })
export const dokumenDaftar = (mode = 'saya') => rpc('dokumen_daftar', { p_mode: mode })
export const dokumenBadge = () => rpc('dokumen_badge')
export const dokumenDetail = (id) => rpc('dokumen_detail', { p_id: id })
export const dokumenPutuskan = (id, status, catatan) => rpc('dokumen_putuskan', { p_id: id, p_status: status, p_catatan: catatan || '' })
export const dokumenHapus = (id) => rpc('dokumen_hapus', { p_id: id })
