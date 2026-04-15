import CardHand from './CardHand'
import PriceChart from './PriceChart'
import QuarterResult from './QuarterResult'
import QuizPanel from './QuizPanel'

export default function GameBoard({
  state,
  onSelectCard,
  onPlayQuarter,
  onQuizComplete,
  onResolveQuarter,
  onNextQuarter,
  onReset,
}) {
  const {
    phase,
    stockData,
    currentQuarter,
    cash,
    hand,
    selectedCard,
    quarterResult,
    history,
    pokemonMessage,
    quizQuestions,
  } = state

  const quarter = stockData?.quarters[currentQuarter]
  const isRevealed = phase === 'resolving' || phase === 'result'
  const isLastQuarter = currentQuarter >= Math.min(3, stockData.quarters.length - 1)

  return (
    <div className="gameboard">
      {/* ── Header ── */}
      <div className="gb-header">
        <div className="gb-ticker">
          <span className="gb-symbol">{stockData.symbol}</span>
          <span className="gb-name">{stockData.name}</span>
        </div>

        <div className="gb-quarter-indicator">
          {[0, 1, 2, 3].map(i => {
            const done = i < currentQuarter
            const active = i === currentQuarter
            return (
              <div
                key={i}
                className={`gb-q-dot ${done ? 'q-done' : active ? 'q-active' : 'q-future'}`}
              >
                Q{i + 1}
              </div>
            )
          })}
        </div>

        <div className="gb-cash">
          <span className="gb-cash-label">CASH</span>
          <span className="gb-cash-value">${cash.toLocaleString()}</span>
        </div>

        <button className="gb-reset" onClick={onReset}>✕ ABANDON</button>
      </div>

      {/* ── Main ── */}
      <div className="gb-main">

        {/* Left: chart + result + messages */}
        <div className="gb-left">
          <PriceChart quarter={quarter} isRevealed={isRevealed} />

          {phase === 'result' && (
            <QuarterResult
              result={quarterResult}
              quarter={quarter}
              onNext={onNextQuarter}
              isLastQuarter={isLastQuarter}
            />
          )}

          {pokemonMessage && (
            <div className="pokemon-box">
              <div className="pokemon-cursor">▶</div>
              <div className="pokemon-text">{pokemonMessage}</div>
            </div>
          )}
        </div>

        {/* Right: controls */}
        <div className="gb-right">

          {/* Quarter header */}
          <div className="gb-quarter-info">
            <div className="gb-q-label">QUARTER {currentQuarter + 1} OF 4</div>
            <div className="gb-q-period">{quarter?.period}</div>
            {isRevealed && quarter && (
              <div className="gb-q-prices">
                <span>${quarter.start_price.toFixed(2)}</span>
                <span style={{ color: 'var(--text-dim)' }}>→</span>
                <span
                  style={{ color: quarter.change_pct >= 0 ? 'var(--up)' : 'var(--down)' }}
                >
                  ${quarter.end_price.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Card pick phase */}
          {phase === 'card_draw' && (
            <>
              <CardHand
                hand={hand}
                selectedCard={selectedCard}
                onSelect={onSelectCard}
                cash={cash}
                disabled={false}
              />

              {selectedCard && (
                <div className="gb-selected-info">
                  <div className="gb-selected-label">{selectedCard.name}</div>
                  <div className="gb-selected-desc">{selectedCard.description}</div>
                  <button
                    className="btn-primary btn-play"
                    onClick={onPlayQuarter}
                  >
                    PLAY Q{currentQuarter + 1} — PAY ${selectedCard.cost} →
                  </button>
                </div>
              )}
            </>
          )}

          {/* Quiz loading phase */}
          {phase === 'quiz_loading' && (
            <div className="quiz-loading">
              <div className="quiz-loading-dots">
                <span /><span /><span />
              </div>
              <div className="quiz-loading-label">GENERATING QUIZ...</div>
            </div>
          )}

          {/* Quiz phase */}
          {phase === 'quiz' && (
            <QuizPanel questions={quizQuestions} onComplete={onQuizComplete} />
          )}

          {/* Resolving phase */}
          {phase === 'resolving' && selectedCard && (
            <div className="gb-resolving">
              <div className="gb-resolving-card">
                <div style={{ fontSize: '2rem', color: selectedCard.color }}>{selectedCard.icon}</div>
                <div style={{ color: selectedCard.color, fontWeight: 'bold', marginTop: 6 }}>
                  {selectedCard.name}
                </div>
                <div className="text-dim">Wins: {selectedCard.winsWhen}</div>
              </div>
              <button className="btn-primary" onClick={onResolveQuarter}>
                REVEAL RESULT →
              </button>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="gb-history">
              <div className="gb-history-label">HISTORY</div>
              {history.map((h, i) => (
                <div
                  key={i}
                  className={`gb-history-row ${h.won ? 'history-win' : 'history-lose'}`}
                >
                  <span style={{ color: 'var(--text-dim)' }}>Q{h.quarter}</span>
                  <span>{h.card.name}</span>
                  <span style={{ color: h.change_pct >= 0 ? 'var(--up)' : 'var(--down)' }}>
                    {h.change_pct > 0 ? '+' : ''}{h.change_pct.toFixed(1)}%
                  </span>
                  <span style={{ color: h.net >= 0 ? 'var(--up)' : 'var(--down)', textAlign: 'right' }}>
                    {h.net >= 0 ? '+' : ''}${h.net}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
