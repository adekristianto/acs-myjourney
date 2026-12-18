// src/services/notif.js — notifikasi di dalam aplikasi + "tujuan" saat notifikasi diketuk.
import { supabase } from '../supabaseClient'

const rpc = async (name, args) => {
  try { const { data, error } = await supabase.rpc(name, args); return { data, error } }
  catch (error) { return { data: null, error } }
}
export const notifJumlah = () => rpc('notif_jumlah')
export const notifDaftar = () => rpc('notif_daftar')
export const notifBaca = (id = null) => rpc('notif_baca', { p_id: id })

// Tujuan layar sesudah notifikasi diketuk. Dibaca sekali oleh layar tujuan.
let tujuan = null
export const setTujuan = (t) => { tujuan = t }
export const ambilTujuan = (layar) => {
  if (tujuan && tujuan.layar === layar) { const t = tujuan; setTimeout(() => { if (tujuan === t) tujuan = null }, 500); return t }
  return null
}
