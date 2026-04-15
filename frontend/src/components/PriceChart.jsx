import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const val = payload[0].value
  return (
    <div className="chart-tooltip">
      <div>{label}</div>
      <div>${val.toFixed(2)}</div>
    </div>
  )
}

export default function PriceChart({ quarter, isRevealed }) {
  if (!quarter) return null

  const data = isRevealed ? quarter.daily : quarter.daily.slice(0, 1)
  const changePct = quarter.change_pct
  const isUp = changePct >= 0
  const lineColor = isRevealed ? (isUp ? 'var(--up)' : 'var(--down)') : 'var(--text-dim)'
  const gradientId = isUp ? 'gradUp' : 'gradDown'

  return (
    <div className="price-chart">
      <div className="chart-header">
        <span className="chart-title">
          Q{quarter.quarter_num} · {quarter.period} · Start ${quarter.start_price.toFixed(2)}
        </span>
        {isRevealed && (
          <span
            className="chart-change"
            style={{ color: isUp ? 'var(--up)' : 'var(--down)' }}
          >
            {changePct > 0 ? '+' : ''}{changePct.toFixed(2)}%
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 4 }}>
          <defs>
            <linearGradient id="gradUp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00e676" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#00e676" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradDown" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff3055" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#ff3055" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke="rgba(30,42,74,0.6)" strokeDasharray="3 3" vertical={false} />

          <XAxis
            dataKey="date"
            tick={{ fill: 'var(--text-dim)', fontSize: 10, fontFamily: 'Courier New' }}
            tickFormatter={d => d.slice(5)}
            interval="preserveStartEnd"
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--text-dim)', fontSize: 10, fontFamily: 'Courier New' }}
            tickFormatter={v => `$${v.toFixed(0)}`}
            domain={['auto', 'auto']}
            width={56}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />

          <Area
            type="monotone"
            dataKey="close"
            stroke={lineColor}
            strokeWidth={2}
            fill={isRevealed ? `url(#${gradientId})` : 'transparent'}
            dot={false}
            animationDuration={600}
          />
        </AreaChart>
      </ResponsiveContainer>

      {!isRevealed && (
        <div className="chart-hidden">
          <span>? ? ? ?</span>
          <small>Price data hidden until quarter resolves</small>
        </div>
      )}
    </div>
  )
}
