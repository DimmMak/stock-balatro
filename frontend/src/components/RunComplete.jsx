export default function RunComplete({ state, onReset }) {
  const { cash, history, symbol, stockData } = state
  const startingCash = 1000
  const netReturn = cash - startingCash
  const returnPct = ((cash - startingCash) / startingCash * 100).toFixed(1)
  const wins = history.filter(h => h.won).length
  const isPositive = netReturn >= 0

  return (
    <div className="run-complete">
      <div className="rc-header">
        {isPositive ? '▲ RUN COMPLETE' : '▼ RUN COMPLETE'}
      </div>

      <div className="rc-ticker">
        {symbol} — {stockData.name}
      </div>

      <div className="rc-stats">
        <div className="rc-stat">
          <div className="rc-stat-label">FINAL CASH</div>
          <div className="rc-stat-value gold">${cash.toLocaleString()}</div>
        </div>
        <div className="rc-stat">
          <div className="rc-stat-label">NET P&amp;L</div>
          <div
            className="rc-stat-value"
            style={{ color: isPositive ? 'var(--up)' : 'var(--down)' }}
          >
            {netReturn >= 0 ? '+' : ''}${netReturn.toLocaleString()} ({returnPct}%)
          </div>
        </div>
        <div className="rc-stat">
          <div className="rc-stat-label">WIN RATE</div>
          <div className="rc-stat-value" style={{ color: 'var(--accent)' }}>
            {wins}/4
          </div>
        </div>
      </div>

      <div className="rc-history">
        <div className="rc-history-header">QUARTER BREAKDOWN</div>
        {history.map((h, i) => (
          <div key={i} className={`rc-row ${h.won ? 'rc-win' : 'rc-lose'}`}>
            <span className="rc-q">Q{h.quarter}</span>
            <span className="rc-card">{h.card.name}</span>
            <span
              className="rc-move"
              style={{ color: h.change_pct >= 0 ? 'var(--up)' : 'var(--down)' }}
            >
              {h.change_pct > 0 ? '+' : ''}{h.change_pct.toFixed(2)}%
            </span>
            <span className="rc-outcome">{h.won ? 'WIN' : 'LOSS'}</span>
            <span
              className="rc-net"
              style={{ color: h.net >= 0 ? 'var(--up)' : 'var(--down)' }}
            >
              {h.net >= 0 ? '+' : ''}${h.net}
            </span>
          </div>
        ))}
      </div>

      {isPositive ? (
        <div className="rc-message up">Level up! Portfolio growing.</div>
      ) : (
        <div className="rc-message down">Blacked out. But you kept the knowledge.</div>
      )}

      <button className="btn-primary btn-large" onClick={onReset}>
        NEW RUN →
      </button>
    </div>
  )
}
