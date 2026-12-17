// src/screens/PoinScreen.jsx — poin saya, papan komsel (Mayor), cara mendapat poin
import { Page, Section, Row } from '../pelayanan/ui'
import { useEffect, useState } from 'react'
import { SUMBER, CARA_POIN, getPapanSemua } from '../services/engagement'

export default function PoinScreen({ data, onBack }) {
  const rinci = Object.entries(data?.rinci || {}).sort((a, b) => b[1] - a[1])
  const [semua, setSemua] = useState(null)
  useEffect(() => { getPapanSemua().then(r => { if (Array.isArray(r.data)) setSemua(r.data) }) }, [])
  return (
    <Page title="Poin & Mayor" onBack={onBack} backLabel="Beranda">
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] p-4"><p className="text-[13px] text-gray-500">Minggu ini</p><p className="text-[32px] font-bold">{data?.minggu ?? 0}</p></div>
        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] p-4"><p className="text-[13px] text-gray-500">Total</p><p className="text-[32px] font-bold">{data?.total ?? 0}</p></div>
      </div>

      {data?.komsel ? (
        <Section title={`Papan komsel ${data.komsel} · minggu ini`} footer="Minggu poin dimulai hari Minggu dan berakhir Sabtu malam. Poin tertinggi menjadi Mayor komsel minggu itu. Yang terlihat hanya nama & poin, bukan isi jurnal.">
          {(data.papan || []).map((p, i) => (
            <Row key={p.nama + i} first={i === 0}>
              <span className="w-7 text-[16px] font-bold text-gray-400">{i === 0 && p.poin > 0 ? '👑' : i + 1}</span>
              <span className={`flex-1 text-[16px] ${p.saya ? 'font-bold text-[#FF8A00]' : ''}`}>{p.saya ? 'Kamu' : p.nama}</span>
              <span className="text-[16px] font-semibold">{p.poin}</span>
            </Row>
          ))}
        </Section>
      ) : (
        <p className="mb-6 text-[14px] text-gray-500">Bergabunglah di komsel untuk ikut papan Mayor.</p>
      )}

      {data?.mayor_lalu && (
        <Section title="Mayor minggu lalu">
          <Row first><span className="text-[20px]">👑</span><span className="flex-1 text-[16px] font-semibold">{data.mayor_lalu.nama}</span><span className="text-[15px] text-gray-500">{data.mayor_lalu.poin} poin</span></Row>
        </Section>
      )}

      {semua && (
        <Section title="Semua komsel · minggu ini" footer="Hanya terlihat oleh gembala & admin. 5 teratas per komsel.">
          {semua.map((k, i) => (
            <Row key={k.komsel} first={i === 0}>
              <span className="flex-1 min-w-0">
                <span className="block text-[16px] font-semibold">{k.komsel} <span className="text-[13px] font-normal text-gray-500">· {k.anggota} anggota</span></span>
                <span className="block text-[13px] text-gray-500">
                  {(k.papan || []).filter(p => p.poin > 0).map((p, j) => `${j === 0 ? '👑 ' : ''}${p.nama} ${p.poin}`).join(' · ') || 'Belum ada poin minggu ini'}
                </span>
                {k.mayor_lalu && <span className="block text-[12px] text-gray-400">Mayor minggu lalu: {k.mayor_lalu.nama} ({k.mayor_lalu.poin})</span>}
              </span>
            </Row>
          ))}
        </Section>
      )}

      {rinci.length > 0 && (
        <Section title="Poinmu minggu ini dari">
          {rinci.map(([k, v], i) => (
            <Row key={k} first={i === 0}><span className="flex-1 text-[16px]">{SUMBER[k] || k}</span><span className="text-[16px] font-semibold">+{v}</span></Row>
          ))}
        </Section>
      )}

      <Section title="Cara mendapat poin">
        {CARA_POIN.map(([a, p, n], i) => (
          <Row key={a} first={i === 0}>
            <span className="flex-1 min-w-0"><span className="block text-[15px]">{a}</span>{n && <span className="block text-[12px] text-gray-500">{n}</span>}</span>
            <span className="text-[15px] font-bold text-[#FF8A00] text-right">{p}</span>
          </Row>
        ))}
      </Section>
    </Page>
  )
}
