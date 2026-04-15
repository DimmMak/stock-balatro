export default function Card({ card, selected, onSelect, disabled, affordable = true }) {
  const canClick = !disabled && affordable && onSelect

  return (
    <div
      className={[
        'card',
        canClick ? 'card-clickable' : '',
        selected ? 'card-selected' : '',
        !affordable ? 'card-unaffordable' : '',
      ].filter(Boolean).join(' ')}
      style={{
        '--card-color': card.color,
        '--card-bg': card.bg,
        '--card-border': card.border,
      }}
      onClick={() => canClick && onSelect(card)}
    >
      <div className="card-header">
        <div className="card-icon">{card.icon}</div>
        <div className="card-name">{card.name}</div>
        {selected && <div className="card-selected-badge">SELECTED</div>}
      </div>
      <div className="card-strategy">{card.strategy}</div>
      <div className="card-wins-when">Wins: {card.winsWhen}</div>
      <div className="card-footer">
        <span className="card-cost">Cost ${card.cost}</span>
        <span className="card-payout">
          {card.type === 'MYSTERY_BOX' ? 'Payout ???' : `Payout $${card.payout}`}
        </span>
      </div>
    </div>
  )
}
