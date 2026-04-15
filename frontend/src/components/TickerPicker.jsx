import { useState } from 'react'

const SUGGESTED = ['AAPL', 'TSLA', 'NVDA', 'MU', 'AMD', 'AMZN', 'MSFT', 'META', 'NFLX', 'COIN']

export default function TickerPicker({ onStart, loading, error }) {
  const [symbol, setSymbol] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const s = symbol.trim().toUpperCase()
    if (s) onStart(s)
  }

  return (
    <div className="ticker-picker">
      <div className="tp-header">
        <div className="tp-logo">STOCK BALATRO</div>
        <div className="tp-tagline">
          Roguelike deckbuilder · Real Yahoo Finance data · Real consequences
        </div>
      </div>

      <div className="tp-card">
        <div className="tp-section-title">SELECT YOUR TICKER</div>

        <form onSubmit={handleSubmit} className="tp-form">
          <input
            type="text"
            value={symbol}
            onChange={e => setSymbol(e.target.value.toUpperCase())}
            placeholder="AAPL"
            className="tp-input"
            disabled={loading}
            autoFocus
            maxLength={10}
          />
          <button
            type="submit"
            className="tp-btn"
            disabled={loading || !symbol.trim()}
          >
            {loading ? 'LOADING...' : 'START RUN →'}
          </button>
        </form>

        {error && <div className="tp-error">⚠ {error}</div>}

        <div className="tp-suggestions-label">QUICK PICKS</div>
        <div className="tp-suggestions">
          {SUGGESTED.map(s => (
            <button
              key={s}
              className="tp-chip"
              onClick={() => onStart(s)}
              disabled={loading}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="tp-rules">
        <div className="tp-rule">
          Pick a ticker → Draw 3 cards → Play 4 quarters → Real price data decides everything
        </div>
        <div className="tp-rule">
          Start with <span className="gold">$1,000</span> · Cards cost money · Winning pays more
        </div>
        <div className="tp-rule">
          You read the market. The market does what it does.
        </div>
      </div>
    </div>
  )
}
