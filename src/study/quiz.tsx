import { useState } from 'react'
import type { Skill } from './skills.ts'

/** Two short questions for the chosen skill. The reason appears after each answer, right or wrong. */
export function Quiz({ skill }: { skill: Skill }) {
  const [given, setGiven] = useState<Record<number, number>>({}), right = skill.quiz.filter((q, i) => given[i] === q.answer).length
  return (
    <section aria-labelledby="quiz-h">
      <h2 id="quiz-h">Test yourself on {skill.name === 'Python' ? 'Python' : skill.name.toLowerCase().replace('mlops', 'MLOps')}</h2>
      <div className="thirds">
        {skill.quiz.map((q, i) => {
          const picked = given[i], answered = picked !== undefined
          return (
            <div key={q.ask}>
              <h3>{q.ask}</h3>
              <div className="options">{q.options.map((o, k) => <button type="button" key={o} disabled={answered} className={answered && k === q.answer ? 'right' : answered && k === picked ? 'wrong' : ''} onClick={() => setGiven({ ...given, [i]: k })}>{o}</button>)}</div>
              <p role="status">{answered ? <><strong>{picked === q.answer ? 'Correct.' : `The answer is “${q.options[q.answer]}”.`}</strong> {q.why}</> : null}</p>
            </div>
          )
        })}
      </div>
      {Object.keys(given).length === skill.quiz.length ? <div className="row"><strong>{right} of {skill.quiz.length} correct</strong><button type="button" onClick={() => setGiven({})}>Try again</button></div> : null}
    </section>
  )
}
