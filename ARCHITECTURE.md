# STOCK BALATRO — Master Architecture Document

> Version 1.1 | April 14, 2026
> Status: Pre-build. This document is the single source of truth before any code is written.

---

## Concept

A roguelike deckbuilder that teaches data engineering pipelines and options trading through real stock market simulation. Every run is a new historical market scenario powered by real Yahoo Finance data.

**Core philosophy:** The market does what it does. Your edge is how well you read it and how well you know the pipeline.

**The addiction loop:**
- Simple to enter — pick a ticker, define your objective, start playing
- Deep to master — card synergies, options strategies, pipeline mastery
- Always fresh — different ticker = different historical scenario = different run
- Always educational — cause and effect through real market events

---

## Core Gameplay Loop

Pick ticker + objective
Draw 3 cards, pick 1 (your options position for the quarter)
Answer quiz questions (data pipeline topics)
Real historical price moves (Yahoo Finance — sacred, unchangeable)
Card resolves based on real price movement
Quiz performance applies payout multiplier
Card is consumed
Next quarter — rebuild your hand with remaining cash

4 steps. That is it.

---

## The Skill Layer

Real price is anchored to Yahoo Finance data. You cannot move it.

What you control:
- Which card you pick (reading the market)
- How well you answer quiz questions (your edge)

Example:
Real price moves -8% (Yahoo Finance, sacred)
Bear Put card played (correct read)
Base payout: $500
Quiz 3/3 correct → 1.5x multiplier
Final payout: $750

vs.

Same price, same card
Quiz 1/3 correct → 0.8x penalty
Final payout: $400

---

## Poker Cards = Options Positions

Cards are consumed every quarter — exactly like real options that expire.

| Card | Strategy | Wins When | Cost |
|---|---|---|---|
| Bull Call | Buy call spread | Price goes UP | $200 |
| Bear Put | Buy put spread | Price goes DOWN | $200 |
| Iron Condor | Sell strangle | Price stays FLAT | $300 |
| Bear Call | Sell call spread | Price flat or DOWN | $250 |
| Bull Put | Sell put spread | Price flat or UP | $250 |
| Straddle | Buy call + put | Price moves BIG either way | $400 |
| Mystery Box | Random card | Unknown RNG | $100 |

Card Synergies:
- Bull Call + Straddle → 2x payout on big up moves
- Bear Put + Iron Condor → always collect something
- 3x Mystery Box run → chaos run, 3x multiplier on everything
- Bull Call + Bear Put → delta neutral, volatility only

Special Card: Leech Seed
Costs more upfront. Survives one losing quarter instead of expiring. Drains cash slowly but keeps you alive.

Card Economy:
- Win quarter → collect payout → buy better cards next quarter
- Lose quarter → less cash → cheaper cards → harder to recover
- Lose two quarters → Mystery Box territory
- Lose three quarters → Blacked out. Must be revived.

---

## Streak System

| Streak | Announcement | Multiplier |
|---|---|---|
| 2 | Its super effective! | 1.5x |
| 3 | Critical hit! | 2x |
| 4 | A critical hit! Its super effective! | 2x |
| 5 | Gained experience rapidly! | 2.5x |
| 7 | Snapped out of confusion! | 3x |
| 9 | Woke up! | 4x |
| All 4 quarters | LEVEL UP! | 5x everything |

Break the streak → Its not very effective. The silence hits harder than any message.

---

## Support Levels

| Trigger | Result |
|---|---|
| End of Q1 positive | Lock in Q1 gains as Support Level 1 |
| End of Q2 positive | Lock in Q2 gains as Support Level 2 |

- Go broke in Q3 or Q4 → fall back to last Support Level, not zero
- Quarter ends negative → no Support Level set
- Displayed as horizontal lines on the price chart
- Real technical analysis concept — learning the mechanic = learning the term

---

## Pokemon Message Bank

| Event | Message |
|---|---|
| Correct answer | Its super effective! |
| Correct answer streak | Critical hit! |
| Wrong answer | Its not very effective... |
| Wrong answer | Hurt itself in confusion! |
| Stock crashes | Its fast asleep! |
| Stock crashes hard | Paralyzed! It cant move! |
| Stock sideways | Getting dizzy... |
| Stock surges | Snapped out of confusion! |
| Stock breakout | Woke up! |
| Bleeding money | Poisoned! Losing HP... |
| Badly bleeding | Its badly poisoned! |
| Card consumed | Fainted! |
| Went broke | Blacked out! |
| Quarter win | Enemy defeated! |
| New quarter | Level up! |
| New card | A new move was learned! |
| Support Level locked | A new move was learned! |
| Perfect quarter | A critical hit! Its super effective! |

---

## Real Stock Data Layer

import yfinance as yf
ticker = yf.Ticker("MU")
hist = ticker.history(period="2y")
earnings = ticker.earnings_dates
info = ticker.info

Price movement per quarter:
net_result = real_historical_change (Yahoo Finance, sacred)
payout_multiplier = base + quiz_streak_bonus - wrong_answer_penalty
final_payout = card_base_payout x payout_multiplier

---

## Quiz Engine (Claude API)

| Quarter | Type | Difficulty |
|---|---|---|
| Q1 | Definitions | Easy |
| Q2 | Application | Medium |
| Q3 | Debugging | Hard |
| Q4 | Synthesis | Expert |

---

## Product Vision

This is not a quiz app with a leaderboard. This is financial literacy through roguelike gameplay.

By the time someone finishes a few runs they understand:
- Options expire — their cards got consumed
- You pay premium upfront — cards cost money
- Volatility affects value — Straddle only pays on big moves
- Hedging removes floor — Iron Condor always collects something
- Edge is execution — quiz performance multiplies payouts

Nobody sat them down and explained derivatives. They just played the game.

---

## Progression and Save Card

--- STOCK BALATRO SAVE ---
Player: [NAME]
Total Portfolio Value: $[AMOUNT]
Runs Completed: [NUMBER]
Win Rate: [PERCENTAGE]
Holdings:
  - MU: bought $[PRICE], now $[PRICE], [RETURN]%
Best Run: [TICKER] +[RETURN]% ([DATE])
Concepts Mastered: [LIST]
Weak Spots: [LIST]
--- END ---

Going broke → lose cards, keep portfolio holdings, restart with $1,000.

---

## Build Stages

| Stage | What Gets Built | Playable? |
|---|---|---|
| Stage 1 | Card system + Yahoo Finance + basic UI | Yes |
| Stage 2 | Quiz engine + payout multiplier logic | Yes |
| Stage 3 | Pokemon messages + visual animations | Yes |
| Stage 4 | Streak system + Support Levels | Yes |
| Stage 5 | Portfolio system + save card | Yes |

---

## Resume Protocol

1. Note last completed stage
2. New Claude Code session
3. Share this GitHub link
4. Say: Continue building stock-balatro, Stage X is complete

---

## Tech Stack

- React frontend
- Claude API for question generation
- Yahoo Finance API (yfinance) for real stock data
- Python/Flask backend for Yahoo Finance calls
- In-memory state for session
- Save card for persistence

---

## Open Questions

- Yahoo Finance — server-side Flask or client-side proxy?
- Card prices — fixed or dynamic based on volatility?
- Cards drawn per quarter — 3 draw pick 1, or open hand?
- Leech Seed — Stage 1 or later unlock?

---

This document is the single source of truth. Update it as decisions are made. Push to GitHub after every major change.
