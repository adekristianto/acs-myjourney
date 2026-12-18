// src/pelayanan/Kasus.jsx — Kasus Pastoral: daftar, kasus baru, detail + update + penugasan.
// Hanya gembala senior, pelapor, dan petugas yang ditugaskan yang bisa melihat sebuah kasus.
import { useEffect, useRef, useState } from 'react'
import { Page, Section, Row, Field, Chips, Badge, inputCls, primaryBtn } from './ui'
import NamaPicker from './NamaPicker'
import FotoPicker from '../components/FotoPicker'
import { useToast } from '../ui/Toast'
import {
  JENIS_KASUS, URGENSI, KEBUTUHAN, STATUS_KASUS, TINDAKAN, labelOf, daftarNama,
  kasusBuat, kasusDaftar, kasusDetail, kasusUpdate, kasusTugaskan, kasusStatus, fmtWaktu, fmtTgl, waLink, todayWIB,
} from '../services/pastoral'

const pesanError = (e) => (String(e?.message || '').includes('3 foto') ? 'Kunjungan wajib minimal 3 foto.' : 'Gagal menyimpan. Periksa koneksi lalu coba lagi.')

export function KasusList({ onBack, onOpen, onNew }) {
  const [rows, setRows] = useState(null)
  const [tampil, setTampil] = useState('aktif')
  useEffect(() => { kasusDaftar().then(({ data }) => setRows(data || [])) }, [])
  const list = (rows || []).filter(r => tampil === 'aktif' ? r.status !== 'selesai' : r.status === 'selesai')
  const hariIni = todayWIB()
  const jatuhTempo = (rows || []).filter(r => r.status !== 'selesai' && r.tanggal_langkah && r.tanggal_langkah <= hariIni)
    .sort((a, b) => a.tanggal_langkah.localeCompare(b.tanggal_langkah))
  return (
    <Page title="Kasus Pastoral" onBack={onBack} backLabel="Pelayanan"
      right={<button onClick={onNew} className="text-[17px] text-[#FF8A00] font-semibold">＋ Baru</button>}>
      <div className="mb-4"><Chips options={[{ value: 'aktif', label: 'Aktif' }, { value: 'selesai', label: 'Selesai' }]} value={tampil} onChange={setTampil} /></div>
      {jatuhTempo.length > 0 && tampil === 'aktif' && (
        <Section title={`Tindak lanjut hari ini · ${jatuhTempo.length}`} footer="Dari 'Langkah berikutnya' di update terakhir. Merah = sudah lewat tanggal.">
          {jatuhTempo.map((r, i) => (
            <Row key={r.id} first={i === 0} onClick={() => onOpen(r.id)}>
              <span className="flex-1 min-w-0">
                <span className="block text-[16px] font-medium">{r.untuk_nama}</span>
                <span className="block text-[13px] text-gray-500 truncate">→ {r.langkah || 'Tindak lanjut'}{r.petugas_nama ? ` · ${r.petugas_nama}` : ''}</span>
              </span>
              <span className={`text-[13px] font-semibold ${r.tanggal_langkah < hariIni ? 'text-[#FF3B30]' : 'text-[#FF9500]'}`}>{r.tanggal_langkah < hariIni ? `Lewat · ${fmtTgl(r.tanggal_langkah)}` : 'Hari ini'}</span>
            </Row>
          ))}
        </Section>
      )}
      {rows === null ? <p className="text-center text-gray-500 mt-8">Memuat…</p> : (
        <Section footer="Hanya gembala, pelapor, dan petugas yang ditugaskan yang bisa melihat kasus. Orang yang dilaporkan tidak diberi tahu.">
          {list.length === 0 && <div className="p-4 text-[15px] text-gray-500">Tidak ada kasus {tampil === 'aktif' ? 'aktif' : 'selesai'}.</div>}
          {list.map((r, i) => {
            const u = URGENSI.find(x => x.value === r.urgensi), st = STATUS_KASUS[r.status]
            return (
              <Row key={r.id} first={i === 0} onClick={() => onOpen(r.id)}>
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: u?.color }} />
                <span className="flex-1 min-w-0">
                  <span className="block text-[16px] font-medium">{r.untuk_nama}
                    {(!r.dibaca_gembala || r.butuh_gembala) && <span className="ml-2 text-[11px] font-bold text-white bg-[#FF3B30] rounded-full px-2 py-0.5">{r.butuh_gembala ? 'Perlu gembala' : 'Baru'}</span>}
                    {r.saya_petugas && r.status === 'ditugaskan' && <span className="ml-2 text-[11px] font-bold text-white bg-[#FF9500] rounded-full px-2 py-0.5">Tugasmu</span>}
                  </span>
                  <span className="block text-[13px] text-gray-500">{labelOf(JENIS_KASUS, r.jenis)} · {fmtWaktu(r.update_terakhir || r.dibuat)}{r.petugas_nama ? ` · ${r.petugas_nama}` : ''}</span>
                </span>
                <Badge color={st?.color}>{st?.label}</Badge>
              </Row>
            )
          })}
        </Section>
      )}
    </Page>
  )
}

export function KasusForm({ onBack, onSaved }) {
  const toast = useToast()
  const [list, setList] = useState([])
  const [orang, setOrang] = useState(null)
  const [f, setF] = useState({ jenis: 'rs', urgensi: 'biasa', sumber: '', ringkasan: '', lokasi: '', boleh_dikunjungi: 'tanya', kontak_keluarga: '', kebutuhan: [] })
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))
  useEffect(() => { daftarNama(false).then(({ data }) => setList(data || [])) }, [])
  const kunjungan = ['rs', 'rumah', 'duka'].includes(f.jenis)

  async function simpan() {
    if (!orang?.nama) return toast.error('Pilih atau ketik nama orangnya dulu.')
    setBusy(true)
    const { data, error } = await kasusBuat({ ...f, untuk_jemaat: orang.id || null, untuk_nama: orang.nama, kebutuhan: f.kebutuhan.map(x => x.toLowerCase()) })
    setBusy(false)
    if (error || !data) return toast.error('Gagal menyimpan. Coba lagi.')
    toast.success('Kasus terkirim ke gembala. Terima kasih!')
    onSaved(data)
  }

  return (
    <Page title="Kasus Baru" onBack={onBack} backLabel="Kasus">
      <Section title="Untuk siapa">
        <Field label="Nama *" hint="Cari nama jemaat ACS, atau ketik nama untuk tamu / bukan jemaat.">
          <NamaPicker list={list} value={orang} onChange={setOrang} />
        </Field>
        <Field label="Kontak keluarga" hint="Nama, hubungan, nomor WA"><input className={inputCls} value={f.kontak_keluarga} onChange={e => set('kontak_keluarga', e.target.value)} placeholder="Ibu Rina (istri) 0812…" /></Field>
      </Section>
      <Section title="Kebutuhan">
        <Field label="Jenis *"><Chips options={JENIS_KASUS} value={f.jenis} onChange={v => set('jenis', v)} /></Field>
        <Field label="Urgensi *"><Chips options={URGENSI} value={f.urgensi} onChange={v => set('urgensi', v)} /></Field>
        <Field label="Ringkasan situasi" hint={f.jenis === 'konseling' ? 'Konseling: cukup tulis jadwal/kebutuhan. Isi percakapan TIDAK dicatat di sini.' : 'Bahasa umum, bukan diagnosis. Contoh: "dirawat setelah operasi, butuh doa".'}>
          <textarea rows={3} className={inputCls + ' resize-none'} value={f.ringkasan} onChange={e => set('ringkasan', e.target.value)} />
        </Field>
        <Field label="Yang diminta"><Chips multi options={KEBUTUHAN} value={f.kebutuhan} onChange={v => set('kebutuhan', v)} /></Field>
        <Field label="Sumber info"><input className={inputCls} value={f.sumber} onChange={e => set('sumber', e.target.value)} placeholder="Keluarga / ketua komsel / lapor sakit di app" /></Field>
      </Section>
      {kunjungan && (
        <Section title="Kunjungan">
          <Field label={f.jenis === 'rs' ? 'Rumah sakit, ruang/kamar, jam besuk' : 'Alamat / lokasi'}><input className={inputCls} value={f.lokasi} onChange={e => set('lokasi', e.target.value)} placeholder={f.jenis === 'rs' ? 'RS Siloam, kamar 302, besuk 17–19' : ''} /></Field>
          <Field label="Keluarga bersedia dikunjungi?"><Chips options={[{ value: 'ya', label: 'Ya' }, { value: 'tidak', label: 'Tidak' }, { value: 'tanya', label: 'Tanya dulu' }]} value={f.boleh_dikunjungi} onChange={v => set('boleh_dikunjungi', v)} /></Field>
        </Section>
      )}
      <p className="px-4 mb-4 text-[13px] text-gray-500">Darurat nyawa: telepon dulu, baru lapor di sini.</p>
      <button className={primaryBtn} disabled={busy} onClick={simpan}>{busy ? 'Mengirim…' : 'Kirim ke gembala'}</button>
    </Page>
  )
}

function UpdateForm({ id, onDone }) {
  const toast = useToast()
  const [u, setU] = useState({ tindakan: 'kunjungan', catatan: '', langkah: '', tanggal_langkah: '', butuh_gembala: false })
  const [foto, setFoto] = useState([])
  const [tanpaFoto, setTanpaFoto] = useState(false)
  const [alasan, setAlasan] = useState('')
  const [busy, setBusy] = useState(false)
  const kunci = useRef(false)
  const set = (k, v) => setU(x => ({ ...x, [k]: v }))
  const wajibFoto = u.tindakan === 'kunjungan'

  async function simpan() {
    if (!u.catatan.trim()) return toast.error('Isi kondisi / catatan singkat.')
    if (wajibFoto && foto.length < 3 && !(tanpaFoto && alasan.trim().length >= 3)) return toast.error('Kunjungan wajib minimal 3 foto.')
    if (kunci.current) return
    kunci.current = true; setBusy(true)
    const lengkap = foto.length >= 3
    const { error } = await kasusUpdate(id, { ...u, foto: wajibFoto || foto.length ? foto : [], tanpa_foto_alasan: tanpaFoto && !lengkap ? alasan : '' })
    kunci.current = false; setBusy(false)
    if (error) return toast.error(pesanError(error))
    toast.success('Update tersimpan.')
    onDone()
  }
  return (
    <Section title="Tambah update">
      <Field label="Tindakan"><Chips options={TINDAKAN} value={u.tindakan} onChange={v => set('tindakan', v)} /></Field>
      <Field label="Kondisi / catatan singkat *"><textarea rows={3} className={inputCls + ' resize-none'} value={u.catatan} onChange={e => set('catatan', e.target.value)} /></Field>
      <Field label={wajibFoto ? 'Foto kunjungan (min. 3) *' : 'Foto (opsional)'} hint={wajibFoto ? 'Tanpa wajah pasien. Boleh foto tim bersama keluarga (dengan izin) atau suasana.' : ''}>
        <FotoPicker value={foto} onChange={setFoto} min={wajibFoto ? 3 : 0} />
        {wajibFoto && foto.length < 3 && (
          <label className="mt-3 flex items-center gap-2 text-[14px]"><input type="checkbox" checked={tanpaFoto} onChange={e => setTanpaFoto(e.target.checked)} /> Foto tidak diizinkan di lokasi</label>
        )}
        {wajibFoto && tanpaFoto && foto.length < 3 && <input className={inputCls + ' mt-2'} value={alasan} onChange={e => setAlasan(e.target.value)} placeholder="Alasan (akan diperiksa gembala)" />}
      </Field>
      <Field label="Langkah berikutnya"><input className={inputCls} value={u.langkah} onChange={e => set('langkah', e.target.value)} placeholder="Besuk lagi / telepon keluarga / antar makanan" /></Field>
      <Field label="Tanggal langkah berikutnya"><input type="date" className={inputCls} value={u.tanggal_langkah} onChange={e => set('tanggal_langkah', e.target.value)} /></Field>
      <Field label="Butuh bantuan gembala?"><Chips options={['Tidak', 'Ya']} value={u.butuh_gembala ? 'Ya' : 'Tidak'} onChange={x => set('butuh_gembala', x === 'Ya')} /></Field>
      <div className="p-4 pt-0"><button className={primaryBtn} disabled={busy} onClick={simpan}>{busy ? 'Menyimpan…' : 'Simpan update'}</button></div>
    </Section>
  )
}

export function KasusDetail({ id, onBack }) {
  const toast = useToast()
  const [d, setD] = useState(null)
  const [pekerja, setPekerja] = useState([])
  const [besar, setBesar] = useState(null)
  const [tanggapan, setTanggapan] = useState('')
  const muat = () => kasusDetail(id).then(({ data, error }) => { if (error) toast.error('Tidak bisa membuka kasus ini.'); setD(data || false) })
  useEffect(() => { muat() // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  useEffect(() => { if (d?.kasus?.saya_gembala) daftarNama(true).then(({ data }) => setPekerja(data || [])) }, [d?.kasus?.saya_gembala])
  if (d === null) return <Page title="Kasus" onBack={onBack} backLabel="Kasus"><p className="text-center text-gray-500 mt-8">Memuat…</p></Page>
  if (!d) return <Page title="Kasus" onBack={onBack} backLabel="Kasus"><p className="text-center text-gray-500 mt-8">Kasus tidak ditemukan.</p></Page>
  const k = d.kasus, st = STATUS_KASUS[k.status], u = URGENSI.find(x => x.value === k.urgensi)

  async function tugaskan(pid) {
    const { error } = await kasusTugaskan(id, pid)
    if (error) return toast.error('Gagal menugaskan.')
    toast.success('Petugas ditetapkan.'); muat()
  }
  async function ubahStatus(s) {
    const { error } = await kasusStatus(id, s)
    if (error) return toast.error('Gagal mengubah status.')
    muat()
  }
  const perluGembala = d.update.length > 0 && d.update[d.update.length - 1].butuh_gembala
  async function tanggapi() {
    if (!tanggapan.trim()) return toast.error('Tulis tanggapan singkat.')
    const { error } = await kasusUpdate(id, { tindakan: 'lainnya', catatan: tanggapan.trim(), butuh_gembala: false })
    if (error) return toast.error('Gagal mengirim.')
    toast.success('Tanggapan terkirim ke petugas.'); setTanggapan(''); muat()
  }
  const teksWA = `Shalom ${(k.petugas_nama || '').split(' ')[0]}, mohon tindak lanjut:\n• ${k.untuk_nama} — ${labelOf(JENIS_KASUS, k.jenis)}${k.lokasi ? `\n• ${k.lokasi}` : ''}\n• Urgensi: ${labelOf(URGENSI, k.urgensi)}\n\nDetail & laporan di My Journey → Pelayanan → Kasus Pastoral. Terima kasih 🙏`

  return (
    <Page title={k.untuk_nama} onBack={onBack} backLabel="Kasus">
      <div className="flex flex-wrap gap-3 mb-4"><Badge color={st?.color}>{st?.label}</Badge><Badge color={u?.color}>{labelOf(URGENSI, k.urgensi)}</Badge><span className="text-[13px] text-gray-500">{labelOf(JENIS_KASUS, k.jenis)}</span></div>
      <Section title="Data kasus">
        {[['Ringkasan', k.ringkasan], ['Lokasi', k.lokasi], ['Bersedia dikunjungi', { ya: 'Ya', tidak: 'Tidak', tanya: 'Tanya dulu' }[k.boleh_dikunjungi]],
          ['Kontak keluarga', k.kontak_keluarga], ['Yang diminta', (k.kebutuhan || []).join(', ')], ['Sumber', k.sumber],
          ['Dilaporkan', `${k.pelapor_nama || '-'} · ${fmtWaktu(k.dibuat)}`], ['Petugas', k.petugas_nama || 'Belum ditugaskan']]
          .filter(([, v]) => v).map(([a, v], i) => (
            <Row key={a} first={i === 0}><span className="w-32 shrink-0 text-[14px] text-gray-500">{a}</span><span className="flex-1 text-[15px] whitespace-pre-wrap">{v}</span></Row>
          ))}
      </Section>

      {k.saya_gembala && (
        <Section title="Gembala" footer="Petugas mendapat notifikasi saat ditugaskan dan saat Bapak menanggapi. Tombol WA membuka pesan siap kirim.">
          <Field label={perluGembala ? '🙋 Petugas minta bantuan gembala' : 'Tanggapan / arahan untuk petugas'}>
            <textarea rows={2} className={inputCls + ' resize-none'} value={tanggapan} onChange={e => setTanggapan(e.target.value)} placeholder="Contoh: Saya telepon keluarganya malam ini." />
            <button onClick={tanggapi} className="mt-2 w-full h-[44px] rounded-xl bg-[#FF8A00] text-white font-semibold">Kirim tanggapan</button>
          </Field>
          <Field label="Tugaskan ke">
            <select className={inputCls} value={k.petugas || ''} onChange={e => tugaskan(e.target.value || null)}>
              <option value="">— belum ditugaskan —</option>
              {pekerja.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
          </Field>
          {k.petugas && k.petugas_hp && (
            <div className="px-4 pb-3"><a href={waLink(k.petugas_hp, teksWA)} target="_blank" rel="noreferrer" className="block text-center h-[44px] leading-[44px] rounded-xl bg-[#25D366] text-white font-semibold">Teruskan via WA ke {k.petugas_nama?.split(' ')[0]}</a></div>
          )}
          {k.petugas && !k.petugas_hp && <p className="px-4 pb-3 text-[13px] text-gray-500">Nomor WA petugas belum diisi di profilnya.</p>}
          <Field label="Status"><Chips options={Object.entries(STATUS_KASUS).map(([v, s]) => ({ value: v, label: s.label }))} value={k.status} onChange={ubahStatus} /></Field>
        </Section>
      )}

      <Section title={`Riwayat · ${d.update.length}`}>
        {d.update.length === 0 && <div className="p-4 text-[15px] text-gray-500">Belum ada update.</div>}
        {d.update.map((x, i) => (
          <div key={x.id} className={`px-4 py-3 ${i ? 'border-t border-black/[0.08] dark:border-white/[0.1]' : ''}`}>
            <p className="text-[13px] text-gray-500">{fmtWaktu(x.dibuat)} · {x.oleh_nama} · <b>{labelOf(TINDAKAN, x.tindakan)}</b>{x.butuh_gembala && <span className="ml-1 text-[#FF3B30] font-semibold">· perlu gembala</span>}</p>
            {x.catatan && <p className="mt-1 text-[15px] whitespace-pre-wrap">{x.catatan}</p>}
            {x.langkah && <p className="mt-1 text-[14px] text-gray-600 dark:text-gray-300">→ {x.langkah}{x.tanggal_langkah ? ` (${fmtTgl(x.tanggal_langkah)})` : ''}</p>}
            {x.tanpa_foto_alasan && <p className="mt-1 text-[13px] text-[#FF9500]">Tanpa foto: {x.tanpa_foto_alasan}</p>}
            {x.foto?.length > 0 && <div className="mt-2 grid grid-cols-3 gap-2">{x.foto.map((src, j) => <button key={j} onClick={() => setBesar(src)} className="aspect-square rounded-lg overflow-hidden"><img src={src} alt="" className="w-full h-full object-cover" /></button>)}</div>}
          </div>
        ))}
      </Section>

      {k.status !== 'selesai' && <UpdateForm key={d.update.length} id={id} onDone={muat} />}

      {besar && <div className="fixed inset-0 z-50 bg-black flex items-center justify-center" onClick={() => setBesar(null)}><img src={besar} alt="" className="max-w-full max-h-full" /></div>}
    </Page>
  )
}
