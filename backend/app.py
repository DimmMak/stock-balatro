from flask import Flask, jsonify, request
from flask_cors import CORS
import yfinance as yf
import pandas as pd
import traceback
import json
import re
import os

app = Flask(__name__)
CORS(app)

# ─── Quiz system prompt (static — used for prompt caching if prefix meets min) ───
QUIZ_SYSTEM = """You are the quiz engine for Stock Balatro, a roguelike card game that teaches options trading and financial markets through real stock market gameplay.

Generate exactly 3 multiple-choice questions about options trading, market concepts, and financial literacy. Return ONLY a valid JSON array with no other text, preamble, or explanation outside the JSON.

Required format:
[
  {
    "question": "Question text here?",
    "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
    "correct": 0,
    "explanation": "One sentence explaining why this answer is correct."
  }
]

Rules:
- "correct" is the 0-indexed position of the right answer (0=A, 1=B, 2=C, 3=D)
- All 4 options must be plausible — no trick questions with obviously wrong options
- Questions must be factually accurate about options trading, market mechanics, and finance
- Explanations must be educational and concise (1-2 sentences max)
- Never repeat the same question twice
- Focus exclusively on: options basics (calls, puts, spreads, premium, strike, expiration), market concepts (volatility, IV, earnings, price movement, Greeks), trading strategies (when and why to use each), and financial literacy (risk/reward, break-even, P&L)
- Never ask about programming, data pipelines, Python, pandas, or software tools"""


# ─── Stock data endpoint ───────────────────────────────────────────────────────
@app.route('/api/stock/<symbol>')
def get_stock(symbol):
    try:
        symbol = symbol.upper().strip()
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period="2y", interval="1d")

        if hist.empty:
            return jsonify({'error': f'No data found for ticker: {symbol}'}), 404

        hist.index = hist.index.tz_convert(None) if hist.index.tzinfo is not None else hist.index
        hist['quarter_period'] = pd.PeriodIndex(hist.index, freq='Q')

        quarters = []
        for period, group in hist.groupby('quarter_period', sort=True):
            if len(group) < 5:
                continue

            closes = group['Close'].values
            start_price = float(closes[0])
            end_price = float(closes[-1])
            change_pct = round((end_price - start_price) / start_price * 100, 2)

            daily = []
            for date, row in group.iterrows():
                daily.append({
                    'date': date.strftime('%Y-%m-%d'),
                    'close': round(float(row['Close']), 2),
                })

            quarters.append({
                'period': str(period),
                'start_price': round(start_price, 2),
                'end_price': round(end_price, 2),
                'change_pct': change_pct,
                'daily': daily,
            })

        quarters = quarters[-8:]
        for i, q in enumerate(quarters):
            q['quarter_num'] = i + 1

        if len(quarters) < 4:
            return jsonify({'error': f'Not enough historical data for {symbol} (need 4+ quarters)'}), 404

        try:
            info = ticker.info
            name = info.get('shortName', symbol)
            sector = info.get('sector', 'Unknown')
        except Exception:
            name = symbol
            sector = 'Unknown'

        return jsonify({
            'symbol': symbol,
            'name': name,
            'sector': sector,
            'quarters': quarters,
        })

    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


# ─── Quiz generation endpoint ──────────────────────────────────────────────────
@app.route('/api/quiz', methods=['POST'])
def generate_quiz():
    api_key = os.environ.get('GROQ_API_KEY')
    if not api_key:
        return jsonify({'error': 'GROQ_API_KEY environment variable not set'}), 500

    try:
        from groq import Groq
        client = Groq(api_key=api_key)

        body = request.json or {}
        quarter = int(body.get('quarter', 1))
        card_name = body.get('card_name', 'Bull Call')
        card_strategy = body.get('card_strategy', 'Buy call spread')
        card_wins_when = body.get('card_wins_when', 'Price goes UP')
        sector = body.get('sector', 'Technology')
        symbol = body.get('symbol', '')

        difficulty_map = {
            1: ('Easy — Definitions',
                'Ask simple definition questions. Good topics: what is a call option vs a put option, '
                'what is the option premium, what is a strike price, what does ITM/OTM/ATM mean, '
                'what is a spread, what is implied volatility. Keep it beginner-friendly.'),
            2: ('Medium — Application',
                'Ask when and why a trader would use this strategy in the real market. '
                'What stock price direction, volatility environment, or earnings setup makes this card the right play? '
                'What is the max profit and max loss? When does this strategy outperform simply buying stock?'),
            3: ('Hard — Scenario & Mechanics',
                'Present a realistic market scenario: a stock price, strike prices, premiums, and expiration. '
                'Ask what happens at expiration, how to calculate break-even, what the P&L is at a given price, '
                'or what risks the trader faces. Connect to real concepts like time decay, delta, or earnings volatility crush.'),
            4: ('Expert — Advanced Strategy',
                'Ask synthesis questions that require connecting multiple concepts: '
                'compare this strategy to alternatives given a specific market outlook, '
                'explain how rising or falling IV affects the position value, '
                'analyze how the Greeks (delta, theta, vega) interact for this trade, '
                'or describe how to adjust or roll the position as market conditions change.'),
        }
        diff_label, diff_instructions = difficulty_map.get(quarter, difficulty_map[1])

        user_prompt = f"""Quarter {quarter}/4 — Difficulty: {diff_label}
Card played: {card_name} ({card_strategy})
This card wins when: {card_wins_when}
Stock: {symbol} ({sector} sector)

Instructions: {diff_instructions}

Generate 3 questions that teach the player about the {card_name} strategy and the financial/options concepts behind it."""

        response = client.chat.completions.create(
            model='llama-3.1-8b-instant',
            max_tokens=1200,
            messages=[
                {'role': 'system', 'content': QUIZ_SYSTEM},
                {'role': 'user', 'content': user_prompt},
            ],
        )

        raw = response.choices[0].message.content.strip()

        # Extract JSON array robustly
        match = re.search(r'\[.*\]', raw, re.DOTALL)
        if not match:
            raise ValueError(f'No JSON array in response. Raw: {raw[:300]}')

        questions = json.loads(match.group())

        # Validate each question
        validated = []
        for q in questions:
            if not all(k in q for k in ('question', 'options', 'correct', 'explanation')):
                continue
            if len(q['options']) != 4:
                continue
            if not (0 <= int(q['correct']) <= 3):
                continue
            validated.append({
                'question': str(q['question']),
                'options': [str(o) for o in q['options'][:4]],
                'correct': int(q['correct']),
                'explanation': str(q['explanation']),
            })

        if len(validated) < 3:
            raise ValueError(f'Only {len(validated)} valid questions generated')

        return jsonify({'questions': validated[:3]})

    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5001)
