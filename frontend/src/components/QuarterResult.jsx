export default function QuarterResult({ result, quarter, onNext, isLastQuarter }) {
  if (!result) return null

  const { resolvedCard, wasMystery, won, payout, basePayout, multiplier, costPaid, net } = result
  const hadQuizBoost = multiplier !== undefined && multiplier !== 1.0

  return (
    <div className={`quarter-result ${won ? 'result-win' : 'result-lose'}`}>
      <div className="qr-header">
        {won ? '▲ POSITION PROFITABLE' : '▼ POSITION EXPIRED WORTHLESS'}
      </div>

      {wasMystery && (
        <div className="qr-mystery">
          Mystery Box revealed: <strong>{resolvedCard.name}</strong>
        </div>
      )}

      <div className="qr-stats">
        <div className="qr-stat">
          <span className="qr-label">QUARTERLY MOVE</span>
          <span
            className="qr-value"
            style={{ color: quarter.change_pct >= 0 ? 'var(--up)' : 'var(--down)' }}
          >
            {quarter.change_pct > 0 ? '+' : ''}{quarter.change_pct.toFixed(2)}%
          </span>
        </div>
        <div className="qr-stat">
          <span className="qr-label">PREMIUM PAID</span>
          <span className="qr-value red">−${costPaid}</span>
        </div>
        <div className="qr-stat">
          <span className="qr-label">PAYOUT</span>
          {hadQuizBoost && won ? (
            <div className="qr-payout-breakdown">
              <span className="qr-base-payout">${basePayout}</span>
              <span className="qr-multiplier-badge" style={{
                color: multiplier >= 1 ? 'var(--up)' : 'var(--down)'
              }}>×{multiplier}</span>
              <span className="qr-value" style={{ color: 'var(--up)' }}>= ${payout}</span>
            </div>
          ) : (
            <span
              className="qr-value"
              style={{ color: payout > 0 ? 'var(--up)' : 'var(--text-dim)' }}
            >
              +${payout}
            </span>
          )}
        </div>
        <div className="qr-stat qr-net">
          <span className="qr-label">NET P&amp;L</span>
          <span
            className="qr-value"
            style={{ color: net >= 0 ? 'var(--up)' : 'var(--down)' }}
          >
            {net >= 0 ? '+' : ''}${net}
          </span>
        </div>
      </div>

      <button className="btn-primary" onClick={onNext}>
        {isLastQuarter ? 'VIEW FINAL RESULTS →' : 'NEXT QUARTER →'}
      </button>
    </div>
  )
}
