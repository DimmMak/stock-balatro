import { useState } from 'react'

export default function QuizPanel({ questions, onComplete }) {
  const [qIdx, setQIdx] = useState(0)
  const [chosen, setChosen] = useState(null)   // index of chosen option for current q
  const [scores, setScores] = useState([])      // boolean[] — one per answered question
  const [done, setDone] = useState(false)

  if (!questions || questions.length === 0) return null

  const q = questions[qIdx]
  const isAnswered = chosen !== null
  const isLast = qIdx === questions.length - 1
  const totalScore = scores.filter(Boolean).length

  function handlePick(optIdx) {
    if (isAnswered) return
    setChosen(optIdx)
  }

  function handleNext() {
    const correct = chosen === q.correct
    const newScores = [...scores, correct]

    if (isLast) {
      setDone(true)
      // brief delay so player sees the final answer feedback
      setTimeout(() => onComplete(newScores.filter(Boolean).length), 800)
    } else {
      setScores(newScores)
      setQIdx(qIdx + 1)
      setChosen(null)
    }
  }

  if (done) {
    return (
      <div className="quiz-panel quiz-done">
        <div className="quiz-done-score">
          {totalScore + (chosen === q.correct ? 1 : 0)}/3
        </div>
        <div className="quiz-done-label">REVEALING...</div>
      </div>
    )
  }

  return (
    <div className="quiz-panel">
      <div className="quiz-header">
        <span className="quiz-progress">Q{qIdx + 1} / {questions.length}</span>
        <span className="quiz-score-tally">
          {scores.filter(Boolean).length} correct so far
        </span>
      </div>

      <div className="quiz-question">{q.question}</div>

      <div className="quiz-options">
        {q.options.map((opt, i) => {
          let cls = 'quiz-option'
          if (isAnswered) {
            if (i === q.correct) cls += ' opt-correct'
            else if (i === chosen) cls += ' opt-wrong'
            else cls += ' opt-dim'
          }
          return (
            <button
              key={i}
              className={cls}
              onClick={() => handlePick(i)}
              disabled={isAnswered}
            >
              <span className="opt-letter">{['A', 'B', 'C', 'D'][i]}</span>
              <span className="opt-text">{opt}</span>
            </button>
          )
        })}
      </div>

      {isAnswered && (
        <div className={`quiz-explanation ${chosen === q.correct ? 'exp-correct' : 'exp-wrong'}`}>
          <span className="exp-verdict">{chosen === q.correct ? '✓ CORRECT' : '✗ WRONG'}</span>
          <span className="exp-text">{q.explanation}</span>
        </div>
      )}

      {isAnswered && (
        <button className="btn-primary btn-quiz-next" onClick={handleNext}>
          {isLast ? 'REVEAL QUARTER →' : 'NEXT QUESTION →'}
        </button>
      )}
    </div>
  )
}
