export const CARD_DEFS = [
  {
    type: 'BULL_CALL',
    name: 'Bull Call',
    icon: '↑',
    strategy: 'Buy call spread',
    winsWhen: 'Price UP > +3%',
    cost: 200,
    payout: 500,
    color: '#00e676',
    bg: 'rgba(0, 230, 118, 0.06)',
    border: 'rgba(0, 230, 118, 0.35)',
    description: 'Profit when the stock rallies. Limited upside, limited risk.',
  },
  {
    type: 'BEAR_PUT',
    name: 'Bear Put',
    icon: '↓',
    strategy: 'Buy put spread',
    winsWhen: 'Price DOWN < -3%',
    cost: 200,
    payout: 500,
    color: '#ff3055',
    bg: 'rgba(255, 48, 85, 0.06)',
    border: 'rgba(255, 48, 85, 0.35)',
    description: 'Profit when the stock falls. Your hedge against bad news.',
  },
  {
    type: 'IRON_CONDOR',
    name: 'Iron Condor',
    icon: '—',
    strategy: 'Sell strangle',
    winsWhen: 'FLAT ±3%',
    cost: 300,
    payout: 600,
    color: '#ffc107',
    bg: 'rgba(255, 193, 7, 0.06)',
    border: 'rgba(255, 193, 7, 0.35)',
    description: 'Collect premium when nothing happens. Boring is profitable.',
  },
  {
    type: 'BEAR_CALL',
    name: 'Bear Call',
    icon: '↘',
    strategy: 'Sell call spread',
    winsWhen: 'Flat or DOWN',
    cost: 250,
    payout: 400,
    color: '#ff7043',
    bg: 'rgba(255, 112, 67, 0.06)',
    border: 'rgba(255, 112, 67, 0.35)',
    description: "Collect premium when the stock doesn't rally.",
  },
  {
    type: 'BULL_PUT',
    name: 'Bull Put',
    icon: '↗',
    strategy: 'Sell put spread',
    winsWhen: 'Flat or UP',
    cost: 250,
    payout: 400,
    color: '#69f0ae',
    bg: 'rgba(105, 240, 174, 0.06)',
    border: 'rgba(105, 240, 174, 0.35)',
    description: "Collect premium when the stock doesn't crash.",
  },
  {
    type: 'STRADDLE',
    name: 'Straddle',
    icon: '⟺',
    strategy: 'Buy call + put',
    winsWhen: 'BIG move ±8%',
    cost: 400,
    payout: 900,
    color: '#c264ff',
    bg: 'rgba(194, 100, 255, 0.06)',
    border: 'rgba(194, 100, 255, 0.35)',
    description: 'Bet on explosive movement, any direction. Volatility is your friend.',
  },
  {
    type: 'MYSTERY_BOX',
    name: 'Mystery Box',
    icon: '?',
    strategy: 'Random card',
    winsWhen: 'Unknown RNG',
    cost: 100,
    payout: 0,
    color: '#607d8b',
    bg: 'rgba(96, 125, 139, 0.06)',
    border: 'rgba(96, 125, 139, 0.35)',
    description: 'The chaos card. Could be anything. You get what you deserve.',
  },
]

export function getCardDef(type) {
  return CARD_DEFS.find(c => c.type === type) || CARD_DEFS.find(c => c.type === 'MYSTERY_BOX')
}

export function drawCards(count = 3, cash) {
  const mystery = getCardDef('MYSTERY_BOX')
  const eligible = CARD_DEFS.filter(c => c.type !== 'MYSTERY_BOX' && c.cost <= cash)

  if (eligible.length === 0) {
    return Array(count).fill(mystery)
  }

  const shuffled = [...eligible].sort(() => Math.random() - 0.5)
  const hand = shuffled.slice(0, Math.min(count, shuffled.length))

  while (hand.length < count) {
    hand.push(mystery)
  }

  return hand
}

// Multiplier table based on quiz score (0–3 correct out of 3)
export const QUIZ_MULTIPLIERS = { 0: 0.7, 1: 0.8, 2: 1.1, 3: 1.5 }

export function resolveCard(card, changePct, multiplier = 1.0) {
  let resolvedCard = card
  let wasMystery = false

  if (card.type === 'MYSTERY_BOX') {
    wasMystery = true
    const pool = CARD_DEFS.filter(c => c.type !== 'MYSTERY_BOX')
    resolvedCard = pool[Math.floor(Math.random() * pool.length)]
  }

  const won = checkWin(resolvedCard.type, changePct)
  const basePayout = won ? resolvedCard.payout : 0
  const payout = Math.round(basePayout * multiplier)

  return {
    resolvedCard,
    wasMystery,
    won,
    basePayout,
    payout,
    multiplier,
    costPaid: card.cost,
    net: payout - card.cost,
    changePct,
  }
}

function checkWin(type, changePct) {
  switch (type) {
    case 'BULL_CALL':    return changePct > 3
    case 'BEAR_PUT':     return changePct < -3
    case 'IRON_CONDOR':  return Math.abs(changePct) <= 3
    case 'BEAR_CALL':    return changePct <= 3
    case 'BULL_PUT':     return changePct >= -3
    case 'STRADDLE':     return Math.abs(changePct) > 8
    default:             return false
  }
}

export function getPokemonMessage(event, changePct = 0) {
  const pools = {
    WIN: [
      "It's super effective!",
      "Enemy defeated!",
      "Critical hit!",
      "A new move was learned!",
    ],
    WIN_BIG: [
      "A critical hit! It's super effective!",
      "Snapped out of confusion!",
      "Woke up!",
    ],
    LOSE: [
      "It's not very effective...",
      "Hurt itself in confusion!",
      "Poisoned! Losing HP...",
    ],
    LOSE_BIG: [
      "Paralyzed! It can't move!",
      "It's badly poisoned!",
      "It's fast asleep!",
    ],
    FLAT: [
      "Getting dizzy...",
      "It's fast asleep...",
    ],
    BROKE: ["Blacked out!"],
    CARD_CONSUMED: ["Fainted!"],
  }

  const pool = pools[event] || pools.WIN
  return pool[Math.floor(Math.random() * pool.length)]
}
