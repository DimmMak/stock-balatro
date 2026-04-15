import Card from './Card'

export default function CardHand({ hand, selectedCard, onSelect, cash, disabled }) {
  return (
    <div className="card-hand">
      <div className="hand-label">YOUR HAND — PICK ONE</div>
      <div className="hand-cards">
        {hand.map((card, i) => (
          <Card
            key={`${card.type}-${i}`}
            card={card}
            selected={selectedCard?.type === card.type && selectedCard?.cost === card.cost}
            onSelect={onSelect}
            disabled={disabled}
            affordable={card.cost <= cash}
          />
        ))}
      </div>
    </div>
  )
}
