// src/components/PointsCard.jsx — ringkasan poin minggu ini + Mayor komsel di Beranda
export default function PointsCard({ data, onOpen }) {
  if (!data) return null
  const mayor = data.papan?.[0]
  return (
    <button onClick={onOpen} className="w-full mt-4 rounded-2xl bg-white dark:bg-[#1C1C1E] p-4 text-left active:opacity-80" data-testid="points-card">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <p className="text-[13px] uppercase tracking-wide text-gray-500 dark:text-gray-400">Poin minggu ini</p>
          <p className="text-[34px] font-bold leading-none mt-1">{data.minggu}<span className="text-[15px] font-semibold text-[#FF8A00] ml-2">poin</span></p>
        </div>
        {data.komsel && (
          <div className="text-right">
            <p className="text-[28px] font-bold leading-none">#{data.peringkat}</p>
            <p className="text-[12px] text-gray-500 dark:text-gray-400 mt-1">dari {data.anggota} · {data.komsel}</p>
          </div>
        )}
      </div>
      {mayor && mayor.poin > 0 && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#FF8A00]/10 px-3 py-2">
          <span className="text-[18px]">👑</span>
          <p className="flex-1 text-[14px]"><b>{mayor.saya ? 'Kamu' : mayor.nama.split(' ')[0]}</b> memimpin minggu ini · {mayor.poin} poin</p>
          <span className="text-gray-400">›</span>
        </div>
      )}
    </button>
  )
}
