import { useState, useCallback } from 'react'
import TickerPicker from './components/TickerPicker'
import GameBoard from './components/GameBoard'
import RunComplete from './components/RunComplete'
import { drawCards, resolveCard, getPokemonMessage, QUIZ_MULTIPLIERS } from './utils/cardLogic'

const STARTING_CASH = 1000

const emptyState = {
  // Core phases:
  //   ticker_select → loading → card_draw → quiz_loading → quiz → resolving → result → run_complete
  phase: 'ticker_select',
  symbol: '',
  stockData: null,
  error: null,

  // Run state
  currentQuarter: 0,
  cash: STARTING_CASH,
  hand: [],
  selectedCard: null,
  quarterResult: null,
  history: [],
  supportLevels: [null, null],
  pokemonMessage: '',

  // Quiz state
  quizQuestions: [],
  quizScore: null,
  quizMultiplier: 1.0,
}

export default function App() {
  const [state, setState] = useState(emptyState)

  // ─── Start run ──────────────────────────────────────────────────────────────
  const startRun = useCallback(async (symbol) => {
    setState(s => ({ ...s, phase: 'loading', symbol, error: null, pokemonMessage: '' }))

    try {
      const res = await fetch(`/api/stock/${symbol}`)
      const data = await res.json()

      if (data.error) throw new Error(data.error)
      if (!data.quarters || data.quarters.length < 4) {
        throw new Error('Not enough historical data for a full run (need 4+ quarters)')
      }

      const hand = drawCards(3, STARTING_CASH)

      setState(s => ({
        ...s,
        phase: 'card_draw',
        stockData: data,
        hand,
        cash: STARTING_CASH,
        currentQuarter: 0,
        history: [],
        supportLevels: [null, null],
        selectedCard: null,
        quarterResult: null,
        quizQuestions: [],
        quizScore: null,
        quizMultiplier: 1.0,
        pokemonMessage: `Run started — ${data.name}. Q1 begins. Choose your position.`,
      }))
    } catch (err) {
      setState(s => ({ ...s, phase: 'ticker_select', error: err.message }))
    }
  }, [])

  // ─── Select card ────────────────────────────────────────────────────────────
  const selectCard = useCallback((card) => {
    setState(s => {
      if (card.cost > s.cash) return s
      return { ...s, selectedCard: card }
    })
  }, [])

  // ─── Play quarter (async — fetches quiz from Claude) ────────────────────────
  // Not memoised with useCallback because it captures state directly
  const playQuarter = async () => {
    if (state.phase !== 'card_draw' || !state.selectedCard || !state.stockData) return

    const { selectedCard, stockData, currentQuarter } = state

    // Deduct premium, enter loading
    setState(s => ({
      ...s,
      phase: 'quiz_loading',
      cash: s.cash - selectedCard.cost,
      quizQuestions: [],
      quizScore: null,
      quizMultiplier: 1.0,
      pokemonMessage: `Premium paid $${selectedCard.cost}. Generating Q${currentQuarter + 1} quiz...`,
    }))

    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quarter: currentQuarter + 1,
          card_name: selectedCard.name,
          card_strategy: selectedCard.strategy,
          card_wins_when: selectedCard.winsWhen,
          sector: stockData.sector,
          symbol: stockData.symbol,
        }),
      })

      const data = await res.json()
      if (data.error) throw new Error(data.error)
      if (!data.questions || data.questions.length < 3) throw new Error('Incomplete quiz response')

      setState(s => ({
        ...s,
        phase: 'quiz',
        quizQuestions: data.questions,
        pokemonMessage: `Q${currentQuarter + 1} quiz — prove your edge. ×1.5 for perfect score.`,
      }))
    } catch (err) {
      console.warn('Quiz unavailable:', err.message)
      setState(s => ({
        ...s,
        phase: 'resolving',
        quizQuestions: [],
        quizScore: null,
        quizMultiplier: 1.0,
        pokemonMessage: 'Quiz unavailable — resolving at base payout.',
      }))
    }
  }

  // ─── Quiz complete callback (called by QuizPanel after all 3 questions) ─────
  const quizComplete = useCallback((score) => {
    const multiplier = QUIZ_MULTIPLIERS[score] ?? 1.0
    const msgs = {
      0: "0/3. It's not very effective... Payout penalized.",
      1: "1/3. Hurt itself in confusion! Payout reduced.",
      2: "2/3. It's super effective! Slight boost applied.",
      3: "3/3. Critical hit! Maximum multiplier!",
    }
    setState(s => ({
      ...s,
      phase: 'resolving',
      quizScore: score,
      quizMultiplier: multiplier,
      pokemonMessage: msgs[score] ?? `Score: ${score}/3`,
    }))
  }, [])

  // ─── Resolve quarter ─────────────────────────────────────────────────────────
  const resolveQuarter = useCallback(() => {
    setState(s => {
      if (!s.selectedCard || !s.stockData) return s

      const quarter = s.stockData.quarters[s.currentQuarter]
      const result = resolveCard(s.selectedCard, quarter.change_pct, s.quizMultiplier)
      const newCash = s.cash + result.payout

      const newSupport = [...s.supportLevels]
      if (s.currentQuarter === 0 && result.net > 0) newSupport[0] = newCash
      if (s.currentQuarter === 1 && result.net > 0) newSupport[1] = newCash

      let finalCash = newCash
      if (newCash <= 0) {
        const fallback = newSupport[1] ?? newSupport[0]
        finalCash = fallback ?? 100
      }

      const historyEntry = {
        quarter: s.currentQuarter + 1,
        card: s.selectedCard,
        resolvedCard: result.resolvedCard,
        wasMystery: result.wasMystery,
        won: result.won,
        change_pct: quarter.change_pct,
        basePayout: result.basePayout,
        payout: result.payout,
        multiplier: result.multiplier,
        quizScore: s.quizScore,
        costPaid: result.costPaid,
        net: result.net,
        cashAfter: finalCash,
      }

      let msgEvent
      if (result.won && Math.abs(quarter.change_pct) > 8) msgEvent = 'WIN_BIG'
      else if (result.won) msgEvent = 'WIN'
      else if (!result.won && Math.abs(quarter.change_pct) > 8) msgEvent = 'LOSE_BIG'
      else msgEvent = 'LOSE'
      const msg = getPokemonMessage(msgEvent, quarter.change_pct)

      return {
        ...s,
        phase: 'result',
        cash: finalCash,
        quarterResult: { ...result, cashAfter: finalCash },
        history: [...s.history, historyEntry],
        supportLevels: newSupport,
        pokemonMessage: msg,
      }
    })
  }, [])

  // ─── Next quarter ────────────────────────────────────────────────────────────
  const nextQuarter = useCallback(() => {
    setState(s => {
      const nextIdx = s.currentQuarter + 1
      const maxQuarter = Math.min(3, s.stockData.quarters.length - 1)

      if (nextIdx > maxQuarter) {
        return { ...s, phase: 'run_complete' }
      }

      const hand = drawCards(3, s.cash)
      return {
        ...s,
        phase: 'card_draw',
        currentQuarter: nextIdx,
        hand,
        selectedCard: null,
        quarterResult: null,
        quizQuestions: [],
        quizScore: null,
        quizMultiplier: 1.0,
        pokemonMessage: `Q${nextIdx + 1} begins. Choose your position.`,
      }
    })
  }, [])

  // ─── Reset ───────────────────────────────────────────────────────────────────
  const resetGame = useCallback(() => setState(emptyState), [])

  // ─── Render ──────────────────────────────────────────────────────────────────
  const { phase } = state

  if (phase === 'run_complete') {
    return <RunComplete state={state} onReset={resetGame} />
  }

  if (phase === 'ticker_select' || phase === 'loading') {
    return (
      <TickerPicker
        onStart={startRun}
        loading={phase === 'loading'}
        error={state.error}
      />
    )
  }

  return (
    <GameBoard
      state={state}
      onSelectCard={selectCard}
      onPlayQuarter={playQuarter}
      onQuizComplete={quizComplete}
      onResolveQuarter={resolveQuarter}
      onNextQuarter={nextQuarter}
      onReset={resetGame}
    />
  )
}
