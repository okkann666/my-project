import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'

const formatYen = (v) => {
  const abs = Math.abs(v)
  const sign = v < 0 ? '-' : ''
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M¥`
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(0)}K¥`
  return `${sign}${abs}¥`
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const profit = payload[0]?.value ?? 0
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-semibold text-gray-700 mb-1">販売数: {Number(label).toLocaleString()} 個</p>
      <p className={profit >= 0 ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
        利益: {formatYen(profit)}
      </p>
    </div>
  )
}

export default function ProfitTrendChart({ params }) {
  const { fixedCost, variableCostPerUnit, pricePerUnit, maxUnits, actualUnits } = params
  const contribution = pricePerUnit - variableCostPerUnit
  const breakEvenUnits = contribution > 0 ? Math.ceil(fixedCost / contribution) : null

  const steps = 40
  const step = Math.max(1, Math.floor(maxUnits / steps))
  const data = Array.from({ length: steps + 1 }, (_, i) => {
    const units = i * step
    const profit = units * pricePerUnit - (fixedCost + units * variableCostPerUnit)
    return { units, profit }
  })

  const actualProfit =
    actualUnits * pricePerUnit - (fixedCost + actualUnits * variableCostPerUnit)

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title mb-0">利益推移</h2>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-gray-500">
            現在:{' '}
            <span className={actualProfit >= 0 ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
              {actualProfit >= 0 ? '+' : ''}{formatYen(actualProfit)}
            </span>
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="lossGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="units"
            tickFormatter={(v) => v.toLocaleString()}
            tick={{ fontSize: 11 }}
            label={{ value: '販売数（個）', position: 'insideBottomRight', offset: -10, fontSize: 11 }}
          />
          <YAxis tickFormatter={formatYen} tick={{ fontSize: 11 }} width={72} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="#9ca3af" strokeWidth={1.5} />
          {breakEvenUnits !== null && breakEvenUnits <= maxUnits && (
            <ReferenceLine
              x={breakEvenUnits}
              stroke="#7c3aed"
              strokeDasharray="4 3"
              strokeWidth={1.5}
            />
          )}
          {actualUnits <= maxUnits && (
            <ReferenceLine
              x={actualUnits}
              stroke="#2563eb"
              strokeDasharray="4 3"
              strokeWidth={1.5}
              label={{
                value: `現在 ${actualUnits.toLocaleString()}個`,
                position: 'top',
                fontSize: 10,
                fill: '#2563eb',
              }}
            />
          )}
          <Area
            type="monotone"
            dataKey="profit"
            stroke="#22c55e"
            strokeWidth={2}
            fill="url(#profitGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
