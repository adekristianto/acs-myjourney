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

function wrap(g, text, x, y, maxW, lh, max = 6) {
  const words = text.split(/\s+/); let line = '', yy = y, n = 0
  for (const w of words) {
    const t = line ? line + ' ' + w : w
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; if (++n >= max - 1) break } else line = t
  }
  if (line) g.fillText(line, x, yy)
  return yy
}
const tanggalID = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }).toUpperCase()

function merek(g, x, y, light = true) {
  if (ikon) { g.save(); g.beginPath(); g.roundRect(x, y, 84, 84, 20); g.clip(); g.drawImage(ikon, x, y, 84, 84); g.restore() }
  g.fillStyle = light ? '#FFFFFF' : '#111111'; g.font = '800 40px Inter, system-ui, sans-serif'; g.fillText('GBI ACS', x + 108, y + 38)
  g.font = '500 30px Inter, system-ui, sans-serif'; g.fillStyle = light ? 'rgba(255,255,255,.85)' : '#555'; g.fillText('@anugrahchurch · My Journey', x + 108, y + 76)
}

// Gambar 1080×1920. foto: HTMLImageElement | null. transparan: true = stiker tanpa latar.
export async function gambar({ desain, foto, transparan, data = {}, isi = {}, minggu = true }) {
  await muatIkon()
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  if (!transparan) {
    if (foto) {
      const s = Math.max(W / foto.width, H / foto.height), w = foto.width * s, h = foto.height * s
      g.drawImage(foto, (W - w) / 2, (H - h) / 2, w, h)
      const gr = g.createLinearGradient(0, H * 0.35, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.78)')
      g.fillStyle = gr; g.fillRect(0, 0, W, H)
      const gt = g.createLinearGradient(0, 0, 0, 360); gt.addColorStop(0, 'rgba(0,0,0,.45)'); gt.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = gt; g.fillRect(0, 0, W, 360)
    } else {
      g.fillStyle = '#0B0B0C'; g.fillRect(0, 0, W, H)
      const r = g.createRadialGradient(900, 380, 40, 900, 380, 1300); r.addColorStop(0, 'rgba(255,138,0,.75)'); r.addColorStop(1, 'rgba(255,138,0,0)')
      g.fillStyle = r; g.fillRect(0, 0, W, H)
    }
  }
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = transparan || foto ? 18 : 0
  g.textBaseline = 'alphabetic'

  if (desain === 'stat') {
    // Ala Strava: label kecil + angka besar, di kiri bawah
    g.fillStyle = '#FF8A00'; g.font = '800 34px Inter, system-ui, sans-serif'; g.fillText(tanggalID(), 90, 1040)
    g.fillStyle = '#FFFFFF'; g.font = '800 64px Inter, system-ui, sans-serif'; g.fillText(minggu ? 'Sunday at ACS ✓' : 'Bertumbuh di ACS', 90, 1120)
    const rows = [['Streak', `${data.streak || 0} hari`], ['Ibadah tahun ini', `${data.ibadah || 0}×`], ['Hari bertumbuh', `${data.hari || 0}`]]
    rows.forEach(([l, v], i) => {
      const y = 1260 + i * 190
      g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '600 34px Inter, system-ui, sans-serif'; g.fillText(l.toUpperCase(), 90, y)
      g.fillStyle = '#FFFFFF'; g.font = '900 120px Inter, system-ui, sans-serif'; g.fillText(v, 86, y + 112)
    })
    merek(g, 90, 1790)
  } else if (desain === 'rhema') {
    const rhema = (isi.rhema || '').trim(), ref = (isi.ayat || '').trim()
    g.fillStyle = '#FFFFFF'; g.font = '800 62px Inter, system-ui, sans-serif'
    wrap(g, minggu ? 'Yes!! Aku ke gereja ACS hari ini.' : 'Ada tempat untukmu di GBI ACS.', 90, 200, 900, 74, 2)
    const teks = rhema || AYAT_DEFAULT[1], label = rhema ? 'RHEMA YANG AKU TERIMA' : 'FIRMAN HARI INI'
    g.fillStyle = '#FF8A00'; g.font = '800 34px Inter, system-ui, sans-serif'; g.fillText(label, 90, 1180)
    g.fillStyle = '#FFFFFF'; g.font = '800 76px Inter, system-ui, sans-serif'
    const end = wrap(g, `“${teks}”`, 90, 1280, 900, 90, 5)
    g.fillStyle = '#FF8A00'; g.font = '800 44px Inter, system-ui, sans-serif'; g.fillText(rhema ? ref : (ref || AYAT_DEFAULT[0]), 90, end + 90)
    merek(g, 90, 1790)
  } else {
    // Minimal: besar di tengah
    g.textAlign = 'center'
    g.fillStyle = '#FFFFFF'; g.font = '900 190px Inter, system-ui, sans-serif'; g.fillText(minggu ? 'SUNDAY' : 'JOIN US', W / 2, 1300)
    g.fillStyle = '#FF8A00'; g.font = '900 150px Inter, system-ui, sans-serif'; g.fillText('at ACS', W / 2, 1450)
    g.fillStyle = '#FFFFFF'; g.font = '600 40px Inter, system-ui, sans-serif'; g.fillText('📍 Bellezza, Permata Hijau · Jakarta', W / 2, 1560)
    g.textAlign = 'left'
    merek(g, 90, 1790)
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

  function pilihFoto(e) {
    const f = e.target.files?.[0]; if (!f) return
    const url = URL.createObjectURL(f), img = new Image()
    img.onload = () => setFoto(img); img.src = url
  }

  const teks = minggu
    ? `Yes!! Aku ke gereja ACS hari ini.${isi.rhema.trim() ? `\nRhema yang aku terima: "${isi.rhema.trim()}"${isi.ayat.trim() ? ` (${isi.ayat.trim()})` : ''}` : ''}\n\n${TAGS}`
    : `Ada tempat untukmu di GBI ACS. Yuk ibadah bareng hari Minggu! 🙏\n${TAGS}`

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
        <div className="fixed inset-0 z-50 bg-black flex flex-col text-white" role="dialog" aria-modal="true" data-testid="share-sheet">
          <div className="flex items-center justify-between px-4 h-14 shrink-0">
            <button onClick={() => setSheet(false)} className="text-[17px]">Batal</button>
            <p className="text-[17px] font-semibold">Bagikan ACS</p>
            <button onClick={() => fileRef.current?.click()} className="text-[17px] text-[#FF8A00] font-semibold">{foto ? 'Ganti foto' : 'Foto'}</button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pilihFoto} />
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center px-6">
            {prev ? <img src={prev} alt="Pratinjau story" className="max-h-full max-w-full rounded-2xl" style={{ aspectRatio: '9/16' }} /> : <div className="text-gray-500">Menyiapkan…</div>}
          </div>
          <div className="shrink-0 px-4 pt-3 pb-5 bg-[#111]">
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
