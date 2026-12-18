// src/pelayanan/PelayananScreen.jsx — pintu masuk modul Pelayanan (hanya untuk yang punya peran)
import { useEffect, useState } from 'react'
import { Page, Section, Row } from './ui'
import { IconChevron } from '../ui/icons'
import ReportForm from './ReportForm'
import AdminPanel from './AdminPanel'
import ActionsView from './ActionsView'
import RolesView from './RolesView'
import KomselAttendance from './KomselAttendance'
import { KomselOverview, KomselMembersAdmin } from './KomselOverview'
import DevotionSettings from './DevotionSettings'
import AbsensiAdmin from './AbsensiAdmin'
import PerayaanAdmin from './PerayaanAdmin'
import PendaftaranAdmin from './PendaftaranAdmin'
import { KOMSEL } from './config'
import { KasusList, KasusForm, KasusDetail } from './Kasus'
import { LaporanList, LaporanForm, LaporanDetail } from './LaporanAcara'
import { kasusBadge } from '../services/pastoral'
import DokumenScreen from '../components/Dokumen'
import { dokumenBadge } from '../services/dokumen'
import { ambilTujuan } from '../services/notif'

const Item = ({ icon, color, title, sub, onClick, first }) => (
  <Row onClick={onClick} first={first}>
    <span className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center text-white text-[15px] shrink-0" style={{ background: color }}>{icon}</span>
    <span className="flex-1 min-w-0"><span className="block text-[17px]">{title}</span>{sub && <span className="block text-[13px] text-gray-500 dark:text-gray-400">{sub}</span>}</span>
    <span className="text-gray-300 dark:text-gray-600"><IconChevron /></span>
  </Row>
)

export default function PelayananScreen({ currentUser, roles, onBack }) {
  const [view, setView] = useState(() => ambilTujuan('pelayanan')?.view || { name: 'hub' })
  const isSuper = roles.some(r => r.role === 'super_admin')
  const isAdmin = isSuper || roles.some(r => r.role === 'admin')
  const myTeams = roles.filter(r => r.role === 'ketua_team').map(r => r.scope)
  const myKomsel = [...new Set(roles.filter(r => ['ketua_komsel', 'pembantu_komsel', 'gembala'].includes(r.role))
    .flatMap(r => r.scope === 'Semua' ? KOMSEL : [r.scope]))]
  const isGembala = roles.some(r => r.role === 'gembala' && r.scope === 'Semua')
  const [badge, setBadge] = useState(0)
  const [dokBadge, setDokBadge] = useState(0)
  const back = () => setView({ name: 'hub' })
  useEffect(() => {
    if (view.name !== 'hub') return
    kasusBadge().then(({ data }) => setBadge(Number(data) || 0))
    if (isAdmin || isGembala) dokumenBadge().then(({ data }) => setDokBadge(Number(data) || 0))
  }, [view.name, isAdmin, isGembala])

  if (view.name === 'dokumen') return <DokumenScreen staf gembala={isGembala} onBack={back} backLabel="Pelayanan" />
  if (view.name === 'kasus') return <KasusList onBack={back} onOpen={id => setView({ name: 'kasusDetail', id })} onNew={() => setView({ name: 'kasusBaru' })} />
  if (view.name === 'kasusBaru') return <KasusForm onBack={() => setView({ name: 'kasus' })} onSaved={id => setView({ name: 'kasusDetail', id })} />
  if (view.name === 'kasusDetail') return <KasusDetail id={view.id} onBack={() => setView({ name: 'kasus' })} />
  if (view.name === 'laporan') return <LaporanList onBack={back} onOpen={id => setView({ name: 'laporanDetail', id })} onNew={() => setView({ name: 'laporanBaru' })} />
  if (view.name === 'laporanBaru') return <LaporanForm onBack={() => setView({ name: 'laporan' })} onSaved={id => setView({ name: 'laporanDetail', id })} />
  if (view.name === 'laporanDetail') return <LaporanDetail id={view.id} onBack={() => setView({ name: 'laporan' })} />
  if (view.name === 'report') return <ReportForm currentUser={currentUser} team={view.team} onBack={back} />
  if (view.name === 'panel') return <AdminPanel currentUser={currentUser} onBack={back} onOpenActions={() => setView({ name: 'actions' })} />
  if (view.name === 'actions') return <ActionsView currentUser={currentUser} onBack={back} />
  if (view.name === 'roles') return <RolesView onBack={back} />
  if (view.name === 'komsel') return <KomselAttendance komsel={view.komsel} currentUser={currentUser} onBack={view.from === 'overview' ? () => setView({ name: 'komselOverview' }) : back} backLabel={view.from === 'overview' ? 'Komsel' : 'Pelayanan'} />
  if (view.name === 'komselOverview') return <KomselOverview onBack={back} onOpen={k => setView({ name: 'komsel', komsel: k, from: 'overview' })} onManage={() => setView({ name: 'komselMembers' })} />
  if (view.name === 'perayaan') return <PerayaanAdmin onBack={back} />
  if (view.name === 'pendaftaran') return <PendaftaranAdmin onBack={back} />
  if (view.name === 'absensi') return <AbsensiAdmin currentUser={currentUser} onBack={back} />
  if (view.name === 'devotion') return <DevotionSettings currentUser={currentUser} onBack={back} />
  if (view.name === 'komselMembers') return <KomselMembersAdmin onBack={() => setView({ name: 'komselOverview' })} />

  return (
    <Page title="Pelayanan" onBack={onBack} backLabel="Beranda">
      {(myTeams.length > 0 || isAdmin) && (
        <Section title="Laporan Minggu" footer="Diisi setelah ibadah, paling lambat Minggu 20:00. ±2 menit.">
          {myTeams.map((t, i) => <Item key={t} first={i === 0} icon="✎" color="#FF8A00" title={`Lapor: ${t}`} onClick={() => setView({ name: 'report', team: t })} />)}
          {isAdmin && <Item first={myTeams.length === 0} icon="✎" color="#8E8E93" title="Isi atas nama team lain" sub="Untuk admin" onClick={() => setView({ name: 'report', team: null })} />}
        </Section>
      )}
      <Section title="Pastoral & acara" footer={isGembala ? 'Angka merah = kasus baru atau yang butuh keputusan gembala.' : 'Laporkan jemaat yang perlu dikunjungi atau didampingi. Hanya gembala & petugas yang bisa melihat.'}>
        <Row first onClick={() => setView({ name: 'kasus' })}>
          <span className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center text-white text-[15px] shrink-0" style={{ background: '#FF3B30' }}>♥</span>
          <span className="flex-1 min-w-0"><span className="block text-[17px]">Kasus Pastoral</span><span className="block text-[13px] text-gray-500 dark:text-gray-400">Kunjungan RS/rumah · duka · konseling · jemaat baru</span></span>
          {badge > 0 && <span className="min-w-[24px] h-[24px] px-1.5 rounded-full bg-[#FF3B30] text-white text-[13px] font-bold flex items-center justify-center">{badge}</span>}
          <span className="text-gray-300 dark:text-gray-600"><IconChevron /></span>
        </Row>
        <Item icon="✎" color="#0A84FF" title="Laporan Acara" sub="APM · Doa Malam · Pelayanan Luar · Devotion" onClick={() => setView({ name: 'laporan' })} />
        {isGembala && !isAdmin && (
            <Row onClick={() => setView({ name: 'dokumen' })}>
              <span className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center text-white text-[15px] shrink-0" style={{ background: '#5856D6' }}>📄</span>
              <span className="flex-1 min-w-0"><span className="block text-[17px]">Dokumen Gereja</span><span className="block text-[13px] text-gray-500 dark:text-gray-400">Akte baptis · nikah · penyerahan anak · ADC</span></span>
              {dokBadge > 0 && <span className="min-w-[24px] h-[24px] px-1.5 rounded-full bg-[#FF3B30] text-white text-[13px] font-bold flex items-center justify-center">{dokBadge}</span>}
              <span className="text-gray-300 dark:text-gray-600"><IconChevron /></span>
            </Row>
        )}
      </Section>
      {myKomsel.length > 0 && (
        <Section title="Absensi Komsel">
          {myKomsel.map((k, i) => <Item key={k} first={i === 0} icon="☑" color="#AF52DE" title={`Komsel ${k}`} sub="Catat kehadiran · lihat siapa perlu disapa" onClick={() => setView({ name: 'komsel', komsel: k })} />)}
        </Section>
      )}
      {isAdmin && (
        <Section title="Admin">
          <Item first icon="＋" color="#34C759" title="Pendaftaran Jemaat Baru" sub="Setujui yang daftar sendiri di aplikasi" onClick={() => setView({ name: 'pendaftaran' })} />
          <Row onClick={() => setView({ name: 'dokumen' })}>
            <span className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center text-white text-[15px] shrink-0" style={{ background: '#5856D6' }}>📄</span>
            <span className="flex-1 min-w-0"><span className="block text-[17px]">Dokumen Gereja</span><span className="block text-[13px] text-gray-500 dark:text-gray-400">Akte baptis · nikah · penyerahan anak · ADC</span></span>
            {dokBadge > 0 && <span className="min-w-[24px] h-[24px] px-1.5 rounded-full bg-[#FF3B30] text-white text-[13px] font-bold flex items-center justify-center">{dokBadge}</span>}
            <span className="text-gray-300 dark:text-gray-600"><IconChevron /></span>
          </Row>
          <Item icon="☑" color="#FF2D55" title="Absensi" sub="Minggu · Meeting Pekerja · Morning Devotion" onClick={() => setView({ name: 'absensi' })} />
          <Item icon="🎂" color="#FF9500" title="Ulang Tahun & Anniversary" sub="Per bulan · salin ke WhatsApp" onClick={() => setView({ name: 'perayaan' })} />
          <Item icon="▤" color="#0A84FF" title="Panel Laporan" sub="Pilih tanggal → semuanya tersusun" onClick={() => setView({ name: 'panel' })} />
          <Item icon="✓" color="#34C759" title="Tindakan" sub="Siapa beresin & kapan selesai" onClick={() => setView({ name: 'actions' })} />
          <Item icon="☑" color="#AF52DE" title="Komsel" sub="Ringkasan 5 komsel · atur anggota" onClick={() => setView({ name: 'komselOverview' })} />
          <Item icon="☀" color="#5856D6" title="Morning Devotion" sub="Bahan eksposisi & link Zoom" onClick={() => setView({ name: 'devotion' })} />
        </Section>
      )}
      {isSuper && (
        <Section title="Super admin">
          <Item first icon="⚙" color="#5E5CE6" title="Kelola Peran" sub="Admin, ketua team, komsel & tim pastoral" onClick={() => setView({ name: 'roles' })} />
        </Section>
      )}
    </Page>
  )
}
