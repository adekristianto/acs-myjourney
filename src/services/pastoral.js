// src/services/pastoral.js — Kasus pastoral & laporan acara. Semua lewat fungsi database (RPC).
// Mengembalikan { data, error }, tidak pernah throw.
import { supabase } from '../supabaseClient'
const safe = async (fn) => { try { return await fn() } catch (error) { return { data: null, error } } }
const rpc = (name, args) => safe(async () => { const { data, error } = await supabase.rpc(name, args); return { data, error } })

export const JENIS_KASUS = [
  { value: 'rs', label: 'Kunjungan RS' }, { value: 'rumah', label: 'Kunjungan rumah' }, { value: 'duka', label: 'Duka' },
  { value: 'konseling', label: 'Konseling' }, { value: 'jemaat_baru', label: 'Jemaat baru' }, { value: 'krisis', label: 'Krisis / darurat' },
  { value: 'praktis', label: 'Kebutuhan praktis' }, { value: 'lainnya', label: 'Lainnya' },
]
export const URGENSI = [
  { value: 'darurat', label: 'Darurat (hari ini)', color: '#FF3B30' },
  { value: 'segera', label: 'Segera (1–3 hari)', color: '#FF9500' },
  { value: 'biasa', label: 'Biasa', color: '#8E8E93' },
]
export const KEBUTUHAN = ['Doa', 'Kunjungan', 'Makanan', 'Transport', 'Bantuan dana', 'Konseling lanjutan']
export const STATUS_KASUS = {
  baru: { label: 'Baru', color: '#FF3B30' }, ditugaskan: { label: 'Ditugaskan', color: '#FF9500' },
  ditangani: { label: 'Ditangani', color: '#0A84FF' }, dipantau: { label: 'Dipantau', color: '#AF52DE' },
  selesai: { label: 'Selesai', color: '#34C759' },
}
export const TINDAKAN = [
  { value: 'kunjungan', label: 'Kunjungan' }, { value: 'telepon', label: 'Telepon' }, { value: 'chat', label: 'Chat' },
  { value: 'doa', label: 'Doa' }, { value: 'lainnya', label: 'Lainnya' },
]
export const labelOf = (list, v) => (list.find(x => x.value === v) || {}).label || v

export const JENIS_ACARA = [
  { value: 'apm', label: 'APM (Jumat 11.45–13.00)' }, { value: 'doa_malam', label: 'Doa Malam' },
  { value: 'pelayanan_luar', label: 'Pelayanan Luar' }, { value: 'devotion', label: 'Morning Devotion' }, { value: 'lainnya', label: 'Lainnya' },
]
export const TEMPAT_LUAR = ['Lapas / Rutan', 'Panti asuhan', 'Panti werdha', 'Rumah sakit', 'Desa / misi', 'Lainnya']
export const JENIS_PELAYANAN = ['Ibadah', 'Khotbah', 'Pujian', 'Doa & konseling singkat', 'Kesaksian', 'Baptisan', 'Pembagian bantuan', 'Lainnya']
export const TANDA = [
  { value: 'undang_lagi', label: '👍 Undang lagi' }, { value: 'perlu_dibina', label: '⚠️ Perlu dibina' }, { value: 'jeda', label: '⏸ Jeda dulu' },
]

export const daftarNama = (hanyaPekerja = false) => rpc('daftar_nama', { p_hanya_pekerja: hanyaPekerja })
export const kasusBuat = (p) => rpc('kasus_buat', { p })
export const kasusDaftar = () => rpc('kasus_daftar')
export const kasusBadge = () => rpc('kasus_badge')
export const kasusDetail = (id) => rpc('kasus_detail', { p_id: id })
export const kasusUpdate = (id, p) => rpc('kasus_update_tambah', { p_id: id, p })
export const kasusTugaskan = (id, petugas) => rpc('kasus_tugaskan', { p_id: id, p_petugas: petugas || null })
export const kasusStatus = (id, status) => rpc('kasus_status', { p_id: id, p_status: status })

export const laporanSimpan = (p) => rpc('laporan_acara_simpan', { p })
export const laporanDaftar = () => rpc('laporan_acara_daftar')
export const laporanDetail = (id) => rpc('laporan_acara_detail', { p_id: id })
export const catatanGembala = (id, tanda, catatan) => rpc('catatan_gembala_tambah', { p_laporan: id, p_tanda: tanda || '', p_catatan: catatan || '' })
export const riwayatPembicara = (nama) => rpc('riwayat_pembicara', { p_nama: nama })

export const todayWIB = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
export const fmtTgl = (d) => { try { return new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) } catch { return d } }
export const fmtWaktu = (t) => { try { return new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) } catch { return t } }
export const waLink = (hp, teks) => {
  let n = String(hp || '').replace(/[^0-9]/g, '')
  if (n.startsWith('0')) n = '62' + n.slice(1)
  return `https://wa.me/${n}?text=${encodeURIComponent(teks)}`
}
