import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'

const formatYen = (value) =>
  value >= 1_000_000
    ? `${(value / 1_000_000).toFixed(1)}M¥`
    : value >= 1_000
    ? `${(value / 1_000).toFixed(0)}K¥`
    : `${value}¥`

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-semibold text-gray-700 mb-2">販売数: {label.toLocaleString()} 個</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="mb-0.5">
          {p.name}: {formatYen(p.value)}
        </p>
      ))}
      {payload.length >= 2 && (
        <p
          className={`mt-1 font-semibold ${
            payload[0].value - payload[1].value >= 0 ? 'text-green-600' : 'text-red-500'
          }`}
        >
          利益: {formatYen(payload[0].value - payload[1].value)}
        </p>
      )}
    </div>
  )
}

export default function BreakEvenChart({ params }) {
  const { fixedCost, variableCostPerUnit, pricePerUnit, maxUnits } = params

  // 損益分岐点 = 固定費 / (単価 - 変動費)
  const contribution = pricePerUnit - variableCostPerUnit
  const breakEvenUnits = contribution > 0 ? Math.ceil(fixedCost / contribution) : null

  const steps = 20
  const step = Math.max(1, Math.floor(maxUnits / steps))
  const data = Array.from({ length: steps + 1 }, (_, i) => {
    const units = i * step
    const revenue = units * pricePerUnit
    const totalCost = fixedCost + units * variableCostPerUnit
    return { units, revenue, totalCost, profit: revenue - totalCost }
  })

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title mb-0">損益分岐点分析</h2>
        {breakEvenUnits !== null ? (
          <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-3 py-1 rounded-full">
            BEP: {breakEvenUnits.toLocaleString()} 個 / {formatYen(breakEvenUnits * pricePerUnit)}
          </span>
        ) : (
          <span className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-full">
            損益分岐点なし（変動費 ≥ 単価）
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="units"
            tickFormatter={(v) => v.toLocaleString()}
            label={{ value: '販売数（個）', position: 'insideBottomRight', offset: -10, fontSize: 11 }}
            tick={{ fontSize: 11 }}
          />
          <YAxis tickFormatter={formatYen} tick={{ fontSize: 11 }} width={70} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />

          {/* 利益ゾーン */}
          <Area
            type="monotone"
            dataKey="profit"
            name="利益"
            fill="#bbf7d0"
            stroke="none"
            fillOpacity={0.4}
          />

          <Line
            type="monotone"
            dataKey="revenue"
            name="売上"
            stroke="#2563eb"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="totalCost"
            name="総コスト"
            stroke="#f97316"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5 }}
          />

          {breakEvenUnits !== null && breakEvenUnits <= maxUnits && (
            <ReferenceLine
              x={breakEvenUnits}
              stroke="#7c3aed"
              strokeDasharray="6 3"
              strokeWidth={2}
              label={{
                value: `BEP: ${breakEvenUnits.toLocaleString()}個`,
                position: 'top',
                fontSize: 11,
                fill: '#7c3aed',
                fontWeight: 600,
              }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs text-gray-500">
        <div className="bg-gray-50 rounded-lg p-2">
          <div className="font-medium text-gray-700">固定費</div>
          <div className="text-base font-bold text-gray-800">{formatYen(fixedCost)}</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <div className="font-medium text-gray-700">限界利益率</div>
          <div className="text-base font-bold text-blue-600">
            {pricePerUnit > 0 ? ((contribution / pricePerUnit) * 100).toFixed(1) : 0}%
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <div className="font-medium text-gray-700">変動費率</div>
          <div className="text-base font-bold text-orange-500">
            {pricePerUnit > 0
              ? ((variableCostPerUnit / pricePerUnit) * 100).toFixed(1)
              : 0}
            %
          </div>
        </div>
      </div>
    </div>
  )
}
