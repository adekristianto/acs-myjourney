// src/components/FotoPicker.jsx — pilih beberapa foto (kamera/galeri), diperkecil otomatis.
// Pola <label> + input asli supaya jalan di Android lama.
import { useState } from 'react'
import { useToast } from '../ui/Toast'

function perkecil(file, max = 1280, q = 0.72) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image()
    img.onload = () => {
      try {
        const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
        const c = document.createElement('canvas')
        c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s)
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', q))
      } catch (e) { URL.revokeObjectURL(url); reject(e) }
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('foto')) }
    img.src = url
  })
}

export default function FotoPicker({ value = [], onChange, min = 0, max = 6, maxPx = 1280, quality = 0.72, label = 'Foto' }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  async function pilih(e) {
    const files = Array.from(e.target.files || []); e.target.value = ''
    if (!files.length) return
    setBusy(true)
    const hasil = []
    for (const f of files.slice(0, max - value.length)) {
      try { hasil.push(await perkecil(f, maxPx, quality)) } catch { toast.error('Satu foto tidak bisa dibuka. Coba foto lain.') }
    }
    setBusy(false)
    onChange([...value, ...hasil].slice(0, max))
  }
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {value.map((src, i) => (
          <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-black/10">
            <img src={src} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute top-1 right-1 w-7 h-7 rounded-full bg-black/60 text-white text-[14px]" aria-label="Hapus foto">✕</button>
          </div>
        ))}
        {value.length < max && (
          <label style={{ position: 'relative', overflow: 'hidden' }} className="aspect-square rounded-xl border-2 border-dashed border-gray-300 dark:border-[#3A3A3C] flex flex-col items-center justify-center text-gray-500 cursor-pointer">
            <span className="text-[26px] leading-none">{busy ? '…' : '＋'}</span>
            <span className="text-[12px] mt-1">{busy ? 'Memproses' : label}</span>
            <input type="file" accept="image/*" multiple onChange={pilih} aria-label="Tambah foto"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
          </label>
        )}
      </div>
      {min > 0 && <p className={`mt-1.5 text-[12px] ${value.length >= min ? 'text-[#34C759]' : 'text-gray-500'}`}>{value.length}/{min} foto minimal{value.length >= min ? ' ✓' : ''}</p>}
    </div>
  )
}
