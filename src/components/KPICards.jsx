const formatYen = (v) => {
  const abs = Math.abs(v)
  const sign = v < 0 ? '-' : ''
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M¥`
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}K¥`
  return `${sign}${abs.toLocaleString()}¥`
}

function KPICard({ label, value, sub, color = 'blue', icon }) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    green: 'bg-green-50 text-green-700 border-green-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    purple: 'bg-purple-50 text-purple-700 border-purple-100',
    orange: 'bg-orange-50 text-orange-700 border-orange-100',
  }

  return (
    <div className={`rounded-2xl border p-5 ${colorMap[color]}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{icon}</span>
        <span className="text-xs font-medium opacity-80">{label}</span>
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      {sub && <div className="text-xs opacity-70 mt-1">{sub}</div>}
    </div>
  )
}

export default function KPICards({ params, projects }) {
  const { fixedCost, variableCostPerUnit, pricePerUnit, actualUnits } = params

  const contribution = pricePerUnit - variableCostPerUnit
  const breakEvenUnits = contribution > 0 ? Math.ceil(fixedCost / contribution) : null
  const revenue = actualUnits * pricePerUnit
  const totalCost = fixedCost + actualUnits * variableCostPerUnit
  const profit = revenue - totalCost
  const marginRate = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : '0.0'
  const safety = breakEvenUnits
    ? (((actualUnits - breakEvenUnits) / actualUnits) * 100).toFixed(1)
    : null

  const avgROI =
    projects.length > 0
      ? (
          projects.reduce((sum, p) => {
            if (p.investment <= 0) return sum
            return sum + ((p.benefit - p.investment) / p.investment) * 100
          }, 0) / projects.length
        ).toFixed(1)
      : null

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
      <KPICard
        label="売上高"
        value={formatYen(revenue)}
        sub={`${actualUnits.toLocaleString()} 個 × ${formatYen(pricePerUnit)}`}
        color="blue"
        icon="💰"
      />
      <KPICard
        label="純利益"
        value={formatYen(profit)}
        sub={`利益率 ${marginRate}%`}
        color={profit >= 0 ? 'green' : 'red'}
        icon={profit >= 0 ? '📈' : '📉'}
      />
      <KPICard
        label="損益分岐点"
        value={breakEvenUnits ? `${breakEvenUnits.toLocaleString()} 個` : 'N/A'}
        sub={breakEvenUnits ? formatYen(breakEvenUnits * pricePerUnit) : '変動費 ≥ 単価'}
        color="purple"
        icon="⚖️"
      />
      <KPICard
        label="安全余裕率"
        value={safety !== null ? `${safety}%` : 'N/A'}
        sub={
          safety !== null
            ? parseFloat(safety) >= 20
              ? '安全圏'
              : parseFloat(safety) >= 0
              ? '要注意'
              : '損失中'
            : '—'
        }
        color={
          safety === null ? 'orange' : parseFloat(safety) >= 20 ? 'green' : parseFloat(safety) >= 0 ? 'orange' : 'red'
        }
        icon="🛡️"
      />
      <KPICard
        label="平均 ROI"
        value={avgROI !== null ? `${parseFloat(avgROI) > 0 ? '+' : ''}${avgROI}%` : '—'}
        sub={`${projects.length} プロジェクト`}
        color={avgROI !== null && parseFloat(avgROI) >= 0 ? 'green' : 'red'}
        icon="🎯"
      />
    </div>
  )
}
