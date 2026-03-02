import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts'

const formatYen = (v) =>
  v >= 1_000_000
    ? `${(v / 1_000_000).toFixed(1)}M¥`
    : v >= 1_000
    ? `${(v / 1_000).toFixed(0)}K¥`
    : `${v}¥`

const ROI_COLORS = {
  positive: '#22c55e',
  breakeven: '#eab308',
  negative: '#ef4444',
}

function roiColor(roi) {
  if (roi > 0) return ROI_COLORS.positive
  if (roi === 0) return ROI_COLORS.breakeven
  return ROI_COLORS.negative
}

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-semibold text-gray-700 mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="mb-0.5">
          {p.name}: {formatYen(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function CostEffectivenessChart({ projects }) {
  const enriched = projects.map((p) => ({
    ...p,
    roi: p.investment > 0 ? ((p.benefit - p.investment) / p.investment) * 100 : 0,
    netBenefit: p.benefit - p.investment,
  }))

  const radarData = enriched.map((p) => ({
    name: p.name,
    ROI: Math.max(0, Math.min(200, p.roi + 100)), // normalize 0–200 で表示
    投資額: Math.min(100, (p.investment / Math.max(...enriched.map((x) => x.investment))) * 100),
    純便益: Math.max(0, Math.min(100, (p.netBenefit / Math.max(...enriched.map((x) => x.benefit))) * 100)),
  }))

  return (
    <div className="card">
      <h2 className="section-title">費用対効果 (ROI) 分析</h2>

      {/* ROI バー */}
      <div className="mb-6">
        <p className="text-xs text-gray-500 mb-3">投資 vs 便益（円）</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={enriched} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={formatYen} tick={{ fontSize: 11 }} width={68} />
            <Tooltip content={<BarTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="investment" name="投資額" fill="#93c5fd" radius={[4, 4, 0, 0]} />
            <Bar dataKey="benefit" name="期待便益" fill="#34d399" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ROI カード */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {enriched.map((p) => (
          <div key={p.name} className="border border-gray-100 rounded-xl p-3 bg-gray-50">
            <div className="text-xs font-medium text-gray-600 truncate mb-1">{p.name}</div>
            <div
              className="text-2xl font-bold"
              style={{ color: roiColor(p.roi) }}
            >
              {p.roi > 0 ? '+' : ''}{p.roi.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-400 mt-0.5">
              純便益: {p.netBenefit >= 0 ? '+' : ''}{formatYen(p.netBenefit)}
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, p.roi / 2 + 50))}%`,
                  backgroundColor: roiColor(p.roi),
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* レーダーチャート */}
      {enriched.length >= 2 && (
        <div>
          <p className="text-xs text-gray-500 mb-2">プロジェクト比較（正規化スコア）</p>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 11 }} />
              {enriched.map((p, i) => (
                <Radar
                  key={p.name}
                  name={p.name}
                  dataKey={p.name}
                  stroke={['#2563eb', '#f97316', '#8b5cf6', '#ec4899'][i % 4]}
                  fill={['#2563eb', '#f97316', '#8b5cf6', '#ec4899'][i % 4]}
                  fillOpacity={0.15}
                />
              ))}
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
