// src/components/ShareCard.jsx — Bagikan ACS ala Strava:
// foto sendiri sebagai latar + stiker statistik/rhema, 3 desain bisa digeser, atau salin stiker transparan untuk IG.
import { useEffect, useRef, useState } from 'react'
import { shareAcs } from '../services/engagement'
import { useToast } from '../ui/Toast'

export const ACS_LINK = 'https://www.anugrahchurch.org'
export const TAGS = '@anugrahchurch @danielhendrata @debbycatharina'
const W = 1080, H = 1920
const DESAIN = [['stat', 'Statistik'], ['rhema', 'Rhema'], ['minimal', 'Minimal']]
const AYAT_DEFAULT = ['Mazmur 122:1', 'Aku bersukacita, ketika dikatakan orang kepadaku: “Mari kita pergi ke rumah TUHAN.”']

let ikon = null
const muatIkon = () => ikon ? Promise.resolve(ikon) : new Promise(r => { const i = new Image(); i.onload = () => { ikon = i; r(i) }; i.onerror = () => r(null); i.src = '/icon-512.png' })

const tanggalID = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }).toUpperCase()

// Huruf: judul & label sans tebal; ayat serif miring supaya terasa seperti Firman, bukan iklan.
const SANS = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
const SERIF = '"Playfair Display", Georgia, "Times New Roman", "Noto Serif", serif'
const LOKASI = '📍 STOREHOUSE · JAKARTA'
// Zona aman IG/WA Story: atas ±250px tertutup tombol, bawah ±280px tertutup kolom caption.
const MEREK_Y = 1660

function spasi(g, px) { if ('letterSpacing' in g) g.letterSpacing = px + 'px' }

// Logo: di foto, bagian bawah sudah digelapkan → tanpa kapsul. Kapsul gelap hanya untuk stiker transparan (latarnya tidak diketahui).
function merek(g, x, y, kapsul = false) {
  g.save()
  g.font = `800 34px ${SANS}`; const w1 = g.measureText('GBI ACS').width
  g.font = `500 26px ${SANS}`; const w2 = g.measureText('@anugrahchurch · My Journey').width
  const pw = 24 + 64 + 20 + Math.max(w1, w2) + 30
  if (kapsul) { g.save(); g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.roundRect(x, y, pw, 96, 48); g.fill(); g.restore() }
  if (ikon) { g.save(); g.beginPath(); g.roundRect(x + 18, y + 16, 64, 64, 16); g.clip(); g.drawImage(ikon, x + 18, y + 16, 64, 64); g.restore() }
  g.fillStyle = '#FFFFFF'; g.font = `800 34px ${SANS}`; g.fillText('GBI ACS', x + 102, y + 46)
  g.fillStyle = 'rgba(255,255,255,.82)'; g.font = `500 26px ${SANS}`; g.fillText('@anugrahchurch · My Journey', x + 102, y + 78)
  g.restore()
}

// Label kecil berspasi lebar (gaya editorial)
function label(g, text, x, y, color = '#FF8A00', size = 28) {
  g.save(); g.fillStyle = color; g.font = `700 ${size}px ${SANS}`; spasi(g, 5); g.fillText(text, x, y); g.restore()
}

// Baris teks: pecah per kata, kembalikan daftar baris
function baris(g, text, maxW) {
  const out = []; let line = ''
  for (const w of text.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w } else line = t }
  if (line) out.push(line); return out
}

// Gambar 1080×1920. foto: HTMLImageElement | null. transparan: true = stiker tanpa latar.
export async function gambar({ desain, foto, transparan, data = {}, isi = {}, minggu = true }) {
  await muatIkon()
  try { await document.fonts?.load?.(`italic 400 60px ${SERIF}`) } catch { /* pakai cadangan */ }
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  if (!transparan) {
    if (foto) {
      const s = Math.max(W / foto.width, H / foto.height), w = foto.width * s, h = foto.height * s
      g.drawImage(foto, (W - w) / 2, (H - h) / 2, w, h)
      // bayangan bawah lebih tebal + sedikit vignette supaya teks selalu terbaca
      const gr = g.createLinearGradient(0, H * 0.42, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.4, 'rgba(0,0,0,.72)'); gr.addColorStop(1, 'rgba(0,0,0,.92)')
      g.fillStyle = gr; g.fillRect(0, 0, W, H)
      const vg = g.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.45, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)')
      g.fillStyle = vg; g.fillRect(0, 0, W, H)
    } else {
      g.fillStyle = '#0B0B0C'; g.fillRect(0, 0, W, H)
      const r = g.createRadialGradient(860, 520, 40, 860, 520, 1300); r.addColorStop(0, 'rgba(255,138,0,.70)'); r.addColorStop(1, 'rgba(255,138,0,0)')
      g.fillStyle = r; g.fillRect(0, 0, W, H)
    }
  }
  // drop shadow tebal supaya teks terbaca di foto ramai/terang
  const bayang = transparan || foto
  g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = bayang ? 28 : 0; g.shadowOffsetY = bayang ? 4 : 0
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'
  const X = 90

  if (desain === 'stat') {
    // Ala Strava: label kecil + angka besar, di kiri bawah
    label(g, tanggalID(), X, 895)
    g.fillStyle = '#FFFFFF'; g.font = `800 60px ${SANS}`; g.fillText(minggu ? 'Sunday at ACS ✓' : 'Bertumbuh di ACS', X, 975)
    const rows = [['Streak', `${data.streak || 0} hari`], ['Ibadah tahun ini', `${data.ibadah || 0}×`], ['Hari bertumbuh', `${data.hari || 0}`]]
    rows.forEach(([l, v], i) => {
      const y = 1110 + i * 165
      label(g, l.toUpperCase(), X, y, 'rgba(255,255,255,.78)', 26)
      g.fillStyle = '#FFFFFF'; g.font = `900 104px ${SANS}`; g.fillText(v, X - 4, y + 100)
    })
    merek(g, X, MEREK_Y, transparan)
  } else if (desain === 'rhema') {
    const rhema = (isi.rhema || '').trim(), ref = (isi.ayat || '').trim()
    const teks = rhema || AYAT_DEFAULT[1]
    const sumber = rhema ? ref : (ref || AYAT_DEFAULT[0])
    // ukuran ayat menyesuaikan panjangnya: maksimal 5 baris
    let size = 66, lines
    for (; size >= 44; size -= 4) { g.font = `italic 400 ${size}px ${SERIF}`; lines = baris(g, teks, 860); if (lines.length <= 5) break }
    lines = lines.slice(0, 6)
    const lh = Math.round(size * 1.22)
    const bawah = MEREK_Y - 70                                  // akhir blok teks
    const tinggiAyat = lines.length * lh
    const ySumber = bawah
    const yAyat0 = ySumber - 62 - tinggiAyat + size              // baseline baris pertama
    const yJudul = yAyat0 - size - 40
    const yLabel = minggu ? yJudul - 92 : yAyat0 - size - 46
    label(g, LOKASI, X, yLabel)
    if (minggu) { g.fillStyle = '#FFFFFF'; g.font = `800 54px ${SANS}`; g.fillText('Yes!! Aku ke gereja hari ini.', X, yJudul) }
    // garis tipis oranye di kiri ayat (sentuhan editorial)
    g.save(); g.shadowBlur = 0; g.fillStyle = '#FF8A00'; g.fillRect(X, yAyat0 - size * 0.8, 6, tinggiAyat - lh + size * 1.05); g.restore()
    g.fillStyle = '#FFFFFF'; g.font = `italic 400 ${size}px ${SERIF}`
    lines.forEach((l, i) => { g.fillText(l, X + 36, yAyat0 + i * lh); if (bayang) g.fillText(l, X + 36, yAyat0 + i * lh) })
    if (sumber) label(g, '— ' + sumber.toUpperCase(), X + 36, ySumber, '#FF8A00', 28)
    else if (rhema) label(g, 'RHEMA YANG AKU TERIMA', X + 36, ySumber, '#FF8A00', 28)
    merek(g, X, MEREK_Y, transparan)
  } else {
    // Minimal: besar di tengah
    g.textAlign = 'center'
    g.fillStyle = '#FFFFFF'; g.font = `900 180px ${SANS}`; g.fillText(minggu ? 'SUNDAY' : 'JOIN US', W / 2, 1290)
    g.fillStyle = '#FF8A00'; g.font = `italic 400 140px ${SERIF}`; g.fillText('at ACS', W / 2, 1440)
    g.save(); g.fillStyle = '#FFFFFF'; g.font = `700 28px ${SANS}`; spasi(g, 5); g.fillText(LOKASI, W / 2, 1540); g.restore()
    g.textAlign = 'left'
    merek(g, X, MEREK_Y, transparan)
  }
  return new Promise(r => c.toBlob(b => r(b), 'image/png'))
}

export default function ShareCard({ minggu, sudah, onShared, stats = {} }) {
  const toast = useToast()
  const [sheet, setSheet] = useState(false)
  const [busy, setBusy] = useState(false)
  const [desain, setDesain] = useState('stat')
  const [foto, setFoto] = useState(null)
  const [isi, setIsi] = useState({ rhema: '', ayat: '' })
  const [prev, setPrev] = useState('')
  const fileRef = useRef(null)
  const data = { streak: stats.streak, ibadah: stats.ibadah, hari: stats.hari }

  // pratinjau langsung (sedikit ditunda saat mengetik)
  useEffect(() => {
    if (!sheet) return
    let alive = true
    const t = setTimeout(async () => {
      const b = await gambar({ desain, foto, data, isi, minggu })
      if (alive && b) setPrev(p => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(b) })
    }, 250)
    return () => { alive = false; clearTimeout(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet, desain, foto, isi.rhema, isi.ayat])

  // Andal di HP Android lama: foto besar diperkecil dulu, error selalu diberi tahu,
  // dan foto yang sama bisa dipilih ulang.
  function pilihFoto(e) {
    const input = e.target
    const f = input.files?.[0]
    input.value = ''
    if (!f) return
    if (f.type && !f.type.startsWith('image/')) return toast.error('File ini bukan foto.')
    const url = URL.createObjectURL(f), img = new Image()
    img.onload = () => {
      try {
        const MAX = 2160, s = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight))
        if (s >= 1) { setFoto(img); return }
        const c = document.createElement('canvas')
        c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s)
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        const kecil = new Image()
        kecil.onload = () => { setFoto(kecil); URL.revokeObjectURL(url) }
        kecil.onerror = () => setFoto(img)
        kecil.src = c.toDataURL('image/jpeg', 0.9)
      } catch { setFoto(img) }
    }
    img.onerror = () => { URL.revokeObjectURL(url); toast.error('Foto tidak bisa dibuka. Coba foto lain, atau ambil ulang dengan kamera.') }
    img.src = url
  }

  const teks = minggu
    ? `Yes!! Aku ke gereja ACS hari ini.${isi.rhema.trim() ? `\nRhema yang aku terima: "${isi.rhema.trim()}"${isi.ayat.trim() ? ` (${isi.ayat.trim()})` : ''}` : ''}\n\n${TAGS}`
    : `Bertumbuh bareng di GBI ACS 🙏\n${TAGS}`

  async function poin(pesan = 'Terima kasih sudah berbagi!') {
    const { data: d } = await shareAcs()
    toast.success(d?.poin > 0 ? `${pesan} +${d.poin} poin` : pesan)
    onShared && onShared()
  }

  async function bagikan() {
    if (busy) return
    setBusy(true)
    try {
      navigator.clipboard?.writeText(TAGS).catch(() => {})
      const blob = await gambar({ desain, foto, data, isi, minggu })
      const file = blob && new File([blob], 'GBI-ACS.png', { type: 'image/png' })
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: `${teks}\n${ACS_LINK}` })
      else if (navigator.share) await navigator.share({ text: teks, url: ACS_LINK })
      else window.open(`https://wa.me/?text=${encodeURIComponent(`${teks}\n${ACS_LINK}`)}`, '_blank', 'noopener')
      await poin(); setSheet(false)
    } catch (e) {
      if (e?.name !== 'AbortError') toast.error('Gagal membuka menu berbagi.')
    } finally { setBusy(false) }
  }

  // Ala Strava: stiker transparan → salin → tempel di IG Story di atas foto sendiri
  async function salinStiker() {
    if (busy) return
    setBusy(true)
    // Penting: clipboard.write dipanggil LANGSUNG saat ketuk (Safari/Chrome), gambar diberikan sebagai Promise
    const blobP = gambar({ desain, foto: null, transparan: true, data, isi, minggu })
    let ok = false
    try {
      if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blobP })])
        ok = true
      }
    } catch { /* lanjut ke simpan file */ }
    try {
      if (!ok) {
        const blob = await blobP
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Stiker-ACS.png'; a.click()
      }
      await poin(ok ? 'Stiker disalin! Buka IG Story, pilih fotomu, tempel.' : 'Stiker tersimpan! Tambahkan di IG Story lewat stiker Foto.')
    } catch { toast.error('Gagal menyiapkan stiker.') } finally { setBusy(false) }
  }

  return (
    <section className={`rounded-2xl p-4 mt-4 ${minggu ? 'bg-[#FF8A00] text-white' : 'bg-white dark:bg-[#1C1C1E]'}`} data-testid="share-card">
      <div className="flex items-center gap-3">
        <span className={`w-[38px] h-[38px] rounded-[10px] flex items-center justify-center text-[18px] ${minggu ? 'bg-white/20' : 'bg-[#FF8A00]/15 text-[#FF8A00]'}`}>↗</span>
        <div className="flex-1 min-w-0">
          <p className="text-[17px] font-semibold leading-tight">{minggu ? 'Bagikan ACS hari ini' : 'Ajak teman ke ACS'}</p>
          <p className={`text-[13px] ${minggu ? 'text-white/85' : 'text-gray-500 dark:text-gray-400'}`}>{sudah ? 'Sudah berbagi hari ini ✓' : `Story dengan fotomu sendiri · +${minggu ? 15 : 5} poin`}</p>
        </div>
        <button onClick={() => setSheet(true)} className={`h-10 px-4 rounded-full text-[15px] font-semibold ${minggu ? 'bg-white text-[#FF8A00]' : 'bg-[#FF8A00] text-white'}`}>Buat</button>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col text-white" role="dialog" aria-modal="true" data-testid="share-sheet"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
          <div className="flex items-center justify-between px-4 h-14 shrink-0">
            <button onClick={() => setSheet(false)} className="text-[17px]">Batal</button>
            <p className="text-[17px] font-semibold">Bagikan ACS</p>
            <label className="relative overflow-hidden text-[17px] text-[#FF8A00] font-semibold cursor-pointer select-none px-1 py-2">
              {foto ? 'Ganti foto' : 'Foto'}
              <input ref={fileRef} type="file" accept="image/*" onChange={pilihFoto} aria-label="Pilih foto"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
            </label>
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6">
            {prev ? <img src={prev} alt="Pratinjau story" className="max-h-full max-w-full rounded-2xl" style={{ aspectRatio: '9/16' }} /> : <div className="text-gray-500">Menyiapkan…</div>}
          </div>
          <div className="shrink-0 px-4 pt-3 bg-[#111]" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)' }}>
            <div className="flex gap-2 justify-center">
              {DESAIN.map(([k, l]) => (
                <button key={k} onClick={() => setDesain(k)} className={`px-4 h-9 rounded-full text-[14px] font-semibold ${desain === k ? 'bg-white text-black' : 'bg-white/10'}`}>{l}</button>
              ))}
            </div>
            {desain === 'rhema' && (
              <div className="mt-3 flex gap-2">
                <input maxLength={120} value={isi.rhema} onChange={e => setIsi(x => ({ ...x, rhema: e.target.value }))} placeholder="Rhema yang aku terima…"
                  className="flex-1 min-w-0 rounded-xl bg-white/10 px-3 h-11 text-[16px] outline-none placeholder:text-white/40" />
                <input maxLength={30} value={isi.ayat} onChange={e => setIsi(x => ({ ...x, ayat: e.target.value }))} placeholder="Ayat"
                  className="w-28 rounded-xl bg-white/10 px-3 h-11 text-[16px] outline-none placeholder:text-white/40" />
              </div>
            )}
            {!foto && <p className="mt-2 text-center text-[13px] text-white/60">Tip: ketuk <b>Foto</b> dan pakai foto ibadahmu, seperti Strava.</p>}
            <p className="mt-2 text-center text-[12px] text-white/60">Tag tersalin otomatis: <span className="text-[#FF8A00]">{TAGS}</span></p>
            <div className="mt-3 flex gap-2">
              <button onClick={salinStiker} disabled={busy} className="flex-1 h-12 rounded-xl bg-white/10 font-semibold">Salin stiker</button>
              <button onClick={bagikan} disabled={busy} className="flex-1 h-12 rounded-xl bg-[#FF8A00] font-semibold">{busy ? '…' : `Bagikan${sudah ? '' : minggu ? ' · +15' : ' · +5'}`}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
