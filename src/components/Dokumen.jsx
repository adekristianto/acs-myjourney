// src/components/Dokumen.jsx — Dokumen Gereja: unggah foto akte/sertifikat, tag ke orang, admin menyetujui.
// Dipakai di Profil (jemaat: dokumen saya & keluarga) dan Pelayanan (admin/gembala: semua & menunggu).
import { useEffect, useState } from 'react'
import { Page, Section, Row, Field, Chips, inputCls, primaryBtn } from '../pelayanan/ui'
import NamaPicker from '../pelayanan/NamaPicker'
import FotoPicker from './FotoPicker'
import { useToast } from '../ui/Toast'
import { daftarNama, fmtTgl } from '../services/pastoral'
import {
  JENIS_DOKUMEN, STATUS_DOK, jenisDok, dokumenSimpan, dokumenDaftar, dokumenDetail, dokumenPutuskan, dokumenHapus,
} from '../services/dokumen'

// Layar lengkap dengan navigasi sendiri. staf = admin/gembala. gembala = gembala senior (boleh dokumen cerai).
export default function DokumenScreen({ staf = false, gembala = false, onBack, backLabel = 'Kembali' }) {
  const [view, setView] = useState({ name: 'list' })
  const [mode, setMode] = useState(staf ? 'menunggu' : 'saya')
  if (view.name === 'baru') return <DokumenForm staf={staf} gembala={gembala} onBack={() => setView({ name: 'list' })} onSaved={id => setView({ name: 'detail', id })} />
  if (view.name === 'detail') return <DokumenDetail id={view.id} onBack={() => setView({ name: 'list' })} />
  return <DokumenList key={mode} staf={staf} mode={mode} setMode={setMode} onBack={onBack} backLabel={backLabel}
    onOpen={id => setView({ name: 'detail', id })} onNew={() => setView({ name: 'baru' })} />
}

function DokumenList({ staf, mode, setMode, onBack, backLabel, onOpen, onNew }) {
  const [rows, setRows] = useState(null)
  useEffect(() => { dokumenDaftar(mode).then(({ data }) => setRows(data || [])) }, [mode])
  return (
    <Page title="Dokumen Gereja" onBack={onBack} backLabel={backLabel}
      right={<button onClick={onNew} className="text-[17px] text-[#FF8A00] font-semibold">＋ Unggah</button>}>
      {staf && <div className="mb-4"><Chips options={[{ value: 'menunggu', label: 'Perlu disetujui' }, { value: 'semua', label: 'Semua' }, { value: 'saya', label: 'Punya saya' }]} value={mode} onChange={setMode} /></div>}
      {rows === null ? <p className="text-center text-gray-500 mt-8">Memuat…</p> : (
        <Section footer={staf
          ? 'Dokumen yang diunggah jemaat perlu disetujui dulu. Dokumen perceraian hanya terlihat oleh gembala.'
          : 'Simpan foto akte baptis, nikah, penyerahan anak, atau sertifikat kelas. Hanya kamu, keluarga yang di-tag, dan admin gereja yang bisa melihat.'}>
          {rows.length === 0 && <div className="p-4 text-[15px] text-gray-500">{mode === 'menunggu' ? 'Tidak ada yang menunggu. 👍' : 'Belum ada dokumen. Ketuk ＋ Unggah.'}</div>}
          {rows.map((r, i) => {
            const j = jenisDok(r.jenis), st = STATUS_DOK[r.status] || {}
            return (
              <Row key={r.id} first={i === 0} onClick={() => onOpen(r.id)}>
                <span className="text-[22px] mr-3">{j.icon}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[16px] font-medium truncate">{r.nama_orang}{r.nama_orang2 ? ` & ${r.nama_orang2}` : ''}</span>
                  <span className="block text-[13px] text-gray-500 truncate">{j.label.split(' (')[0]}{r.keterangan ? ` · ${r.keterangan}` : ''}{r.tanggal ? ` · ${fmtTgl(r.tanggal)}` : ''}{r.gereja ? ` · ${r.gereja}` : ''}</span>
                </span>
                {r.status !== 'disetujui' && <span className="text-[12px] font-medium ml-2" style={{ color: st.color }}>{r.status === 'menunggu' ? 'Menunggu' : 'Ditolak'}</span>}
              </Row>
            )
          })}
        </Section>
      )}
    </Page>
  )
}

function DokumenForm({ staf, gembala, onBack, onSaved }) {
  const toast = useToast()
  const [list, setList] = useState([])
  const [untuk, setUntuk] = useState('saya')            // jemaat: 'saya' | 'keluarga'
  const [orang, setOrang] = useState(null)              // staf: { id, nama }
  const [pasangan, setPasangan] = useState(null)
  const [f, setF] = useState({ jenis: 'baptis', nama_orang: '', nama_pasangan: '', keterangan: '', tanggal: '', tempat: 'acs', gereja: '', kota: '', nomor: '', dilayani_oleh: '' })
  const [foto, setFoto] = useState([])
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))
  useEffect(() => { if (staf) daftarNama(false).then(({ data }) => setList(data || [])) }, [staf])
  const jenisOpts = JENIS_DOKUMEN.filter(j => !j.gembalaSaja || gembala).map(j => ({ value: j.value, label: `${j.icon} ${j.label.split(' (')[0]}` }))
  const nikah = f.jenis === 'nikah'

  async function simpan() {
    const p = { jenis: f.jenis, keterangan: f.keterangan, tanggal: f.tanggal, kota: f.kota, nomor: f.nomor, dilayani_oleh: f.dilayani_oleh, foto,
      gereja: f.tempat === 'acs' ? 'GBI ACS' : f.gereja }
    if (staf) {
      if (!orang?.nama) return toast.error('Pilih atau ketik nama orangnya.')
      p.jemaat_id = orang.id || ''; p.nama_orang = orang.nama
      if (nikah && pasangan?.nama) { p.jemaat_id2 = pasangan.id || ''; p.nama_orang2 = pasangan.nama }
    } else if (untuk === 'saya') {
      p.untuk_saya = true
    } else {
      if (!f.nama_orang.trim()) return toast.error('Isi nama anggota keluarga.')
      p.nama_orang = f.nama_orang
    }
    if (!staf && nikah && f.nama_pasangan.trim()) p.nama_orang2 = f.nama_pasangan
    if (f.tempat === 'lain' && !f.gereja.trim()) return toast.error('Isi nama gereja.')
    if (foto.length < 1) return toast.error('Tambahkan foto dokumen (minimal 1).')
    setBusy(true)
    const { data, error } = await dokumenSimpan(p)
    setBusy(false)
    if (error || !data) return toast.error('Gagal menyimpan. Coba lagi.')
    toast.success(staf ? 'Dokumen tersimpan.' : 'Terkirim. Admin akan memeriksa dan menyetujui.')
    onSaved(data)
  }

  return (
    <Page title="Unggah Dokumen" onBack={onBack} backLabel="Dokumen">
      <Section title="Jenis dokumen">
        <div className="p-4"><Chips options={jenisOpts} value={f.jenis} onChange={v => set('jenis', v)} /></div>
      </Section>
      <Section title={nikah ? 'Mempelai' : 'Dokumen milik siapa'}>
        <div className="p-4 space-y-4">
          {staf ? (
            <>
              <Field label={nikah ? 'Mempelai pria / pertama *' : 'Nama *'} hint="Cari jemaat ACS, atau ketik nama kalau bukan jemaat.">
                <NamaPicker list={list} value={orang} onChange={setOrang} />
              </Field>
              {nikah && <Field label="Mempelai kedua"><NamaPicker list={list} value={pasangan} onChange={setPasangan} /></Field>}
            </>
          ) : (
            <>
              <Chips options={[{ value: 'saya', label: 'Saya sendiri' }, { value: 'keluarga', label: 'Anggota keluarga' }]} value={untuk} onChange={setUntuk} />
              {untuk === 'keluarga' && <Field label="Nama lengkap *"><input className={inputCls} value={f.nama_orang} onChange={e => set('nama_orang', e.target.value)} placeholder="Contoh: nama anak" /></Field>}
              {nikah && <Field label="Nama pasangan"><input className={inputCls} value={f.nama_pasangan} onChange={e => set('nama_pasangan', e.target.value)} /></Field>}
            </>
          )}
        </div>
      </Section>
      <Section title="Keterangan">
        <div className="p-4 space-y-4">
          {(f.jenis === 'adc' || f.jenis === 'lainnya') && <Field label="Nama kelas / dokumen"><input className={inputCls} value={f.keterangan} onChange={e => set('keterangan', e.target.value)} placeholder="Contoh: ADC 400" /></Field>}
          <Field label="Tanggal (lihat di dokumen)"><input type="date" className={inputCls} value={f.tanggal} onChange={e => set('tanggal', e.target.value)} /></Field>
          <Field label="Gereja">
            <Chips options={[{ value: 'acs', label: 'GBI ACS' }, { value: 'lain', label: 'Gereja lain' }]} value={f.tempat} onChange={v => set('tempat', v)} />
          </Field>
          {f.tempat === 'lain' && <Field label="Nama gereja *"><input className={inputCls} value={f.gereja} onChange={e => set('gereja', e.target.value)} placeholder="Contoh: GBI Rungkut" /></Field>}
          <Field label="Kota"><input className={inputCls} value={f.kota} onChange={e => set('kota', e.target.value)} placeholder="Contoh: Surabaya" /></Field>
          <Field label="Nomor akte / sertifikat"><input className={inputCls} value={f.nomor} onChange={e => set('nomor', e.target.value)} /></Field>
          <Field label="Dilayani oleh (pendeta)"><input className={inputCls} value={f.dilayani_oleh} onChange={e => set('dilayani_oleh', e.target.value)} /></Field>
        </div>
      </Section>
      <Section title="Foto *" footer="Akte/sertifikat: foto lurus dari atas, tulisan terbaca. Belum ada akte? Boleh foto acaranya dulu. Maks. 4 foto.">
        <div className="p-4"><FotoPicker value={foto} onChange={setFoto} min={1} max={4} maxPx={1800} quality={0.82} label="Foto" /></div>
      </Section>
      <button className={primaryBtn} disabled={busy} onClick={simpan}>{busy ? 'Menyimpan…' : staf ? 'Simpan dokumen' : 'Kirim untuk disetujui'}</button>
      <div className="h-8" />
    </Page>
  )
}

function DokumenDetail({ id, onBack }) {
  const toast = useToast()
  const [d, setD] = useState(null)
  const [catatan, setCatatan] = useState('')
  const [besar, setBesar] = useState(null)
  const [busy, setBusy] = useState(false)
  const load = () => dokumenDetail(id).then(({ data, error }) => setD(error ? false : data))
  useEffect(() => { load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  async function putuskan(status) {
    setBusy(true); const { error } = await dokumenPutuskan(id, status, catatan); setBusy(false)
    if (error) return toast.error('Gagal. Coba lagi.')
    toast.success(status === 'disetujui' ? 'Disetujui ✓' : 'Ditolak'); load()
  }
  async function hapus() {
    if (!window.confirm('Hapus dokumen ini?')) return
    const { error } = await dokumenHapus(id)
    if (error) return toast.error('Tidak bisa dihapus.')
    toast.success('Dihapus'); onBack()
  }

  if (d === null) return <Page title="Dokumen" onBack={onBack} backLabel="Dokumen"><p className="text-center text-gray-500 mt-8">Memuat…</p></Page>
  if (d === false) return <Page title="Dokumen" onBack={onBack} backLabel="Dokumen"><p className="text-center text-gray-500 mt-8">Dokumen tidak ditemukan atau kamu tidak berhak melihatnya.</p></Page>
  const j = jenisDok(d.jenis), st = STATUS_DOK[d.status] || {}
  const info = [
    ['Jenis', `${j.icon} ${j.label.split(' (')[0]}${d.keterangan ? ` · ${d.keterangan}` : ''}`],
    ['Nama', `${d.nama_orang}${d.jemaat_id ? ' (jemaat ACS)' : ''}`],
    d.nama_orang2 && ['Pasangan', `${d.nama_orang2}${d.jemaat_id2 ? ' (jemaat ACS)' : ''}`],
    d.tanggal && ['Tanggal', fmtTgl(d.tanggal)],
    d.gereja && ['Gereja', `${d.gereja}${d.kota ? `, ${d.kota}` : ''}`],
    !d.gereja && d.kota && ['Kota', d.kota],
    d.nomor && ['Nomor', d.nomor],
    d.dilayani_oleh && ['Dilayani oleh', d.dilayani_oleh],
    ['Diunggah', `${d.pengunggah || '-'} · ${fmtTgl(d.dibuat)}`],
  ].filter(Boolean)

  return (
    <Page title="Dokumen" onBack={onBack} backLabel="Dokumen">
      <div className="mb-4 rounded-2xl p-3 text-[14px] font-medium" style={{ background: st.color + '1A', color: st.color }}>
        {st.label}{d.diputuskan_nama && d.status !== 'menunggu' ? ` oleh ${d.diputuskan_nama}` : ''}{d.catatan_admin ? ` — ${d.catatan_admin}` : ''}
      </div>
      <Section title="Data">
        {info.map(([k, v], i) => (
          <Row key={k} first={i === 0}><span className="w-[110px] text-[14px] text-gray-500">{k}</span><span className="flex-1 text-[15px]">{v}</span></Row>
        ))}
      </Section>
      <Section title={`Foto · ${(d.foto || []).length}`} footer="Ketuk foto untuk memperbesar.">
        <div className="p-3 grid grid-cols-2 gap-2">
          {(d.foto || []).map((src, i) => <img key={i} src={src} alt={`Halaman ${i + 1}`} onClick={() => setBesar(src)} className="w-full rounded-xl object-cover aspect-[3/4] bg-black/5" />)}
        </div>
      </Section>
      {d.saya_admin && (
        <Section title="Keputusan admin" footer="Periksa: nama, tanggal, dan gereja sesuai dengan foto.">
          <div className="p-4 space-y-3">
            <input className={inputCls} value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan (wajib kalau ditolak)" />
            <div className="flex gap-2">
              <button disabled={busy} onClick={() => putuskan('disetujui')} className="flex-1 h-[46px] rounded-xl bg-[#34C759] text-white font-semibold disabled:opacity-60">Setujui</button>
              <button disabled={busy || catatan.trim().length < 3} onClick={() => putuskan('ditolak')} className="flex-1 h-[46px] rounded-xl bg-[#FF3B30] text-white font-semibold disabled:opacity-40">Tolak</button>
            </div>
          </div>
        </Section>
      )}
      {(d.saya_admin || (d.saya_pengunggah && d.status !== 'disetujui')) && (
        <button onClick={hapus} className="w-full h-[46px] rounded-xl text-[#FF3B30] text-[16px]">Hapus dokumen</button>
      )}
      <div className="h-8" />
      {besar && <div className="fixed inset-0 z-50 bg-black flex items-center justify-center" onClick={() => setBesar(null)}><img src={besar} alt="" className="max-w-full max-h-full" /></div>}
    </Page>
  )
}
