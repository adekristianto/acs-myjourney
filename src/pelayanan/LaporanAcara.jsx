// src/pelayanan/LaporanAcara.jsx — Laporan APM, Doa Malam, Pelayanan Luar, Morning Devotion.
// Catatan Gembala hanya terlihat oleh gembala senior. Nomor WA pembicara hanya admin & gembala.
import { useEffect, useState } from 'react'
import { Page, Section, Row, Field, Chips, inputCls, primaryBtn } from './ui'
import NamaPicker from './NamaPicker'
import FotoPicker from '../components/FotoPicker'
import { useToast } from '../ui/Toast'
import {
  JENIS_ACARA, TEMPAT_LUAR, JENIS_PELAYANAN, TANDA, labelOf, daftarNama, laporanSimpan, laporanDaftar,
  laporanDetail, catatanGembala, riwayatPembicara, todayWIB, fmtTgl, fmtWaktu,
} from '../services/pastoral'

export function LaporanList({ onBack, onOpen, onNew }) {
  const [rows, setRows] = useState(null)
  useEffect(() => { laporanDaftar().then(({ data }) => setRows(data || [])) }, [])
  return (
    <Page title="Laporan Acara" onBack={onBack} backLabel="Pelayanan"
      right={<button onClick={onNew} className="text-[17px] text-[#FF8A00] font-semibold">＋ Baru</button>}>
      {rows === null ? <p className="text-center text-gray-500 mt-8">Memuat…</p> : (
        <Section footer="APM · Doa Malam · Pelayanan Luar · Morning Devotion. Laporan Minggu tetap lewat Laporan Minggu per team.">
          {rows.length === 0 && <div className="p-4 text-[15px] text-gray-500">Belum ada laporan. Ketuk ＋ Baru.</div>}
          {rows.map((r, i) => (
            <Row key={r.id} first={i === 0} onClick={() => onOpen(r.id)}>
              <span className="flex-1 min-w-0">
                <span className="block text-[16px] font-medium">{labelOf(JENIS_ACARA, r.jenis).split(' (')[0]}{r.lokasi ? ` · ${r.lokasi}` : ''}</span>
                <span className="block text-[13px] text-gray-500">{fmtTgl(r.tanggal)}{r.pembicara_nama ? ` · ${r.pembicara_nama}` : ''}{r.jumlah_hadir ? ` · ${r.jumlah_hadir} hadir` : ''}{r.jumlah_foto ? ` · ${r.jumlah_foto} foto` : ''}</span>
              </span>
              {r.ada_catatan && <span className="text-[12px] text-[#FF8A00]">✎ catatan</span>}
            </Row>
          ))}
        </Section>
      )}
    </Page>
  )
}

export function LaporanForm({ onBack, onSaved }) {
  const toast = useToast()
  const [list, setList] = useState([])
  const [pembicara, setPembicara] = useState(null)
  const [f, setF] = useState({ jenis: 'apm', tanggal: todayWIB(), tempat_jenis: '', lokasi: '', topik: '', pembicara_wa: '', wl_nama: '', tim: '',
    jumlah_tim: '', jumlah_hadir: '', jenis_pelayanan: [], makan_siang: '', sembako: '', bawaan_lain: '', hasil: '', catatan: '' })
  const [foto, setFoto] = useState([])
  const [tanpaFoto, setTanpaFoto] = useState(false)
  const [alasan, setAlasan] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))
  useEffect(() => { daftarNama(false).then(({ data }) => setList(data || [])) }, [])
  const luar = f.jenis === 'pelayanan_luar'

  async function simpan() {
    if (!f.tanggal) return toast.error('Isi tanggal.')
    if (f.tanggal > todayWIB()) return toast.error('Laporan hanya untuk acara yang sudah terjadi.')
    if (!pembicara?.nama) return toast.error('Isi nama pembicara.')
    if (luar && !f.lokasi.trim()) return toast.error('Isi nama lokasi.')
    if (luar && foto.length < 3 && !(tanpaFoto && alasan.trim().length >= 3)) return toast.error('Pelayanan luar wajib minimal 3 foto.')
    setBusy(true)
    const { data, error } = await laporanSimpan({ ...f, pembicara_nama: pembicara.nama, pembicara_jemaat: pembicara.id || '', foto, tanpa_foto_alasan: tanpaFoto && foto.length < 3 ? alasan : '' })
    setBusy(false)
    if (error || !data) return toast.error(String(error?.message || '').includes('3 foto') ? 'Pelayanan luar wajib minimal 3 foto.' : String(error?.message || '').includes('belum terjadi') ? 'Laporan hanya untuk acara yang sudah terjadi.' : 'Gagal menyimpan. Coba lagi.')
    toast.success('Laporan tersimpan. Terima kasih!')
    onSaved(data)
  }

  return (
    <Page title="Laporan Acara" onBack={onBack} backLabel="Laporan">
      <Section title="Acara">
        <Field label="Jenis *"><Chips options={JENIS_ACARA.map(x => ({ value: x.value, label: x.label.split(' (')[0] }))} value={f.jenis} onChange={v => set('jenis', v)} /></Field>
        <Field label="Tanggal *"><input type="date" max={todayWIB()} className={inputCls} value={f.tanggal} onChange={e => set('tanggal', e.target.value)} /></Field>
        {luar && <Field label="Jenis tempat"><Chips options={TEMPAT_LUAR} value={f.tempat_jenis} onChange={v => set('tempat_jenis', v)} /></Field>}
        <Field label={luar ? 'Nama lokasi *' : 'Lokasi'}><input className={inputCls} value={f.lokasi} onChange={e => set('lokasi', e.target.value)} placeholder={luar ? 'Rutan Salemba, Blok B' : 'Bellezza / Storehouse / Zoom'} /></Field>
        <Field label="Topik / judul Firman"><input className={inputCls} value={f.topik} onChange={e => set('topik', e.target.value)} /></Field>
      </Section>
      <Section title="Yang melayani">
        <Field label="Pembicara *" hint="Cari jemaat ACS, atau ketik nama pembicara tamu."><NamaPicker list={list} value={pembicara} onChange={setPembicara} placeholder="Nama pembicara…" /></Field>
        {pembicara && !pembicara.id && <Field label="Nomor WA pembicara tamu" hint="Hanya terlihat oleh admin & gembala, untuk ucapan dan undangan."><input className={inputCls} inputMode="tel" value={f.pembicara_wa} onChange={e => set('pembicara_wa', e.target.value)} placeholder="08…" /></Field>}
        <Field label="Worship leader"><input className={inputCls} value={f.wl_nama} onChange={e => set('wl_nama', e.target.value)} /></Field>
        <Field label="Tim yang bertugas" hint="Tulis nama, pisahkan dengan koma"><textarea rows={2} className={inputCls + ' resize-none'} value={f.tim} onChange={e => set('tim', e.target.value)} /></Field>
        <Field label="Jumlah hadir / dilayani"><input type="number" inputMode="numeric" min="0" className={inputCls} value={f.jumlah_hadir} onChange={e => set('jumlah_hadir', e.target.value)} /></Field>
      </Section>
      {luar && (
        <Section title="Pelayanan luar">
          <Field label="Jenis pelayanan"><Chips multi options={JENIS_PELAYANAN} value={f.jenis_pelayanan} onChange={v => set('jenis_pelayanan', v)} /></Field>
          <Field label="Jumlah tim yang ikut"><input type="number" inputMode="numeric" min="0" className={inputCls} value={f.jumlah_tim} onChange={e => set('jumlah_tim', e.target.value)} /></Field>
          <Field label="Makan siang (porsi)"><input type="number" inputMode="numeric" min="0" className={inputCls} value={f.makan_siang} onChange={e => set('makan_siang', e.target.value)} /></Field>
          <Field label="Paket sembako"><input type="number" inputMode="numeric" min="0" className={inputCls} value={f.sembako} onChange={e => set('sembako', e.target.value)} /></Field>
          <Field label="Bawaan lain"><input className={inputCls} value={f.bawaan_lain} onChange={e => set('bawaan_lain', e.target.value)} placeholder="Alkitab, pakaian, obat" /></Field>
          <Field label="Foto (min. 3) *" hint="Di Lapas/Rutan biasanya pembicara yang boleh memotret.">
            <FotoPicker value={foto} onChange={setFoto} min={3} />
            {foto.length < 3 && <label className="mt-3 flex items-center gap-2 text-[14px]"><input type="checkbox" checked={tanpaFoto} onChange={e => setTanpaFoto(e.target.checked)} /> Foto tidak diizinkan di lokasi</label>}
            {tanpaFoto && foto.length < 3 && <input className={inputCls + ' mt-2'} value={alasan} onChange={e => setAlasan(e.target.value)} placeholder="Alasan (akan diperiksa gembala)" />}
          </Field>
        </Section>
      )}
      {!luar && <Section title="Foto (opsional)"><div className="p-4"><FotoPicker value={foto} onChange={setFoto} /></div></Section>}
      <Section title="Hasil">
        <Field label="Hasil / respons" hint="Contoh: 5 orang minta didoakan, 2 menerima Tuhan"><textarea rows={2} className={inputCls + ' resize-none'} value={f.hasil} onChange={e => set('hasil', e.target.value)} /></Field>
        <Field label="Catatan"><textarea rows={2} className={inputCls + ' resize-none'} value={f.catatan} onChange={e => set('catatan', e.target.value)} placeholder="Kendala, rencana berikutnya" /></Field>
      </Section>
      <button className={primaryBtn} disabled={busy} onClick={simpan}>{busy ? 'Menyimpan…' : 'Kirim laporan'}</button>
    </Page>
  )
}

export function LaporanDetail({ id, onBack }) {
  const toast = useToast()
  const [d, setD] = useState(null)
  const [riwayat, setRiwayat] = useState([])
  const [tanda, setTanda] = useState('')
  const [teks, setTeks] = useState('')
  const [besar, setBesar] = useState(null)
  const muat = () => laporanDetail(id).then(({ data }) => setD(data || false))
  useEffect(() => { muat() // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  useEffect(() => { if (d?.saya_gembala && d.laporan?.pembicara_nama) riwayatPembicara(d.laporan.pembicara_nama).then(({ data }) => setRiwayat(data || [])) }, [d?.saya_gembala, d?.laporan?.pembicara_nama])
  if (d === null) return <Page title="Laporan" onBack={onBack} backLabel="Laporan"><p className="text-center text-gray-500 mt-8">Memuat…</p></Page>
  if (!d) return <Page title="Laporan" onBack={onBack} backLabel="Laporan"><p className="text-center text-gray-500 mt-8">Laporan tidak ditemukan.</p></Page>
  const l = d.laporan

  async function kirimCatatan() {
    if (!tanda && !teks.trim()) return toast.error('Pilih tanda atau tulis catatan.')
    const { error } = await catatanGembala(id, tanda, teks)
    if (error) return toast.error('Gagal menyimpan catatan.')
    setTanda(''); setTeks(''); toast.success('Catatan gembala tersimpan.'); muat()
  }
  const baris = [
    ['Tanggal', fmtTgl(l.tanggal)], ['Tempat', [l.tempat_jenis, l.lokasi].filter(Boolean).join(' · ')], ['Topik', l.topik],
    ['Pembicara', l.pembicara_nama], ['WA pembicara', d.pembicara_wa], ['Worship leader', l.wl_nama], ['Tim', l.tim],
    ['Jumlah tim', l.jumlah_tim], ['Hadir / dilayani', l.jumlah_hadir], ['Pelayanan', (l.jenis_pelayanan || []).join(', ')],
    ['Makan siang', l.makan_siang ? `${l.makan_siang} porsi` : null], ['Sembako', l.sembako ? `${l.sembako} paket` : null], ['Bawaan lain', l.bawaan_lain],
    ['Hasil', l.hasil], ['Catatan', l.catatan], ['Tanpa foto', l.tanpa_foto_alasan], ['Dilaporkan', `${l.pelapor_nama || '-'} · ${fmtWaktu(l.dibuat)}`],
  ].filter(([, v]) => v !== null && v !== undefined && v !== '')

  return (
    <Page title={labelOf(JENIS_ACARA, l.jenis).split(' (')[0]} onBack={onBack} backLabel="Laporan">
      <Section>
        {baris.map(([a, v], i) => <Row key={a} first={i === 0}><span className="w-32 shrink-0 text-[14px] text-gray-500">{a}</span><span className="flex-1 text-[15px] whitespace-pre-wrap">{String(v)}</span></Row>)}
      </Section>
      {l.foto?.length > 0 && (
        <Section title={`Foto · ${l.foto.length}`}>
          <div className="p-3 grid grid-cols-3 gap-2">{l.foto.map((src, j) => <button key={j} onClick={() => setBesar(src)} className="aspect-square rounded-lg overflow-hidden"><img src={src} alt="" className="w-full h-full object-cover" /></button>)}</div>
        </Section>
      )}
      {d.saya_gembala && (<>
        <Section title="Catatan gembala" footer="Hanya terlihat oleh gembala. Pembicara, petugas, dan admin tidak bisa membaca.">
          {(d.catatan || []).map((c, i) => (
            <Row key={i} first={i === 0}><span className="flex-1"><span className="block text-[14px] font-semibold">{c.tanda ? labelOf(TANDA, c.tanda) : ''}</span>{c.catatan && <span className="block text-[15px] whitespace-pre-wrap">{c.catatan}</span>}<span className="block text-[12px] text-gray-500">{c.oleh_nama} · {fmtWaktu(c.dibuat)}</span></span></Row>
          ))}
          <Field label="Tanda"><Chips options={TANDA} value={tanda} onChange={v => setTanda(v === tanda ? '' : v)} /></Field>
          <Field label="Catatan"><textarea rows={2} className={inputCls + ' resize-none'} value={teks} onChange={e => setTeks(e.target.value)} placeholder="Khotbah kuat, aplikatif, tepat waktu…" /></Field>
          <div className="p-4 pt-0"><button className={primaryBtn} onClick={kirimCatatan}>Simpan catatan</button></div>
        </Section>
        {riwayat.length > 1 && (
          <Section title={`Riwayat ${l.pembicara_nama}`}>
            {riwayat.map((r, i) => <Row key={i} first={i === 0}><span className="flex-1 text-[15px]">{fmtTgl(r.tanggal)} · {labelOf(JENIS_ACARA, r.jenis).split(' (')[0]}{r.topik ? ` · ${r.topik}` : ''}</span><span className="text-[13px]">{r.tanda ? labelOf(TANDA, r.tanda) : ''}</span></Row>)}
          </Section>
        )}
      </>)}
      {besar && <div className="fixed inset-0 z-50 bg-black flex items-center justify-center" onClick={() => setBesar(null)}><img src={besar} alt="" className="max-w-full max-h-full" /></div>}
    </Page>
  )
}
