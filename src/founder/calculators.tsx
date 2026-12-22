import { useState } from 'react'
import { Slide } from '../lab/frame.tsx'
import { dilute, runway, unitEconomics, valueNeeded } from './money.ts'

const number = (v: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: v < 100 ? 1 : 0 }).format(v)

function useNumbers<T extends Record<string, number>>(start: T) {
  const [v, set] = useState(start)
  return { v, bind: (key: keyof T) => ({ value: v[key], onChange: (n: number) => set({ ...v, [key]: n }) }) }
}

function Customer() {
  const { v, bind } = useNumbers({ price: 12, serve: 4, leave: 8, win: 30 }), u = unitEconomics(v.price, v.serve, v.leave, v.win)
  return (
    <div><h3>Does one customer pay off?</h3>
      <p className="answer">{u.margin <= 0 ? 'Every customer loses money' : `Each brings in ${number(u.lifetime)} and costs ${number(v.win)} to win`}</p>
      <p>{u.margin <= 0 ? 'Raise the price or lower the cost first.' : `You earn back the cost after ${number(u.payback)} months. ${u.ratio >= 3 ? 'That leaves room for mistakes.' : 'Many founders aim for at least three times the cost.'}`}</p>
      <Slide label="Price each month" min={1} max={100} {...bind('price')} /><Slide label="Cost to serve, AI included" min={0} max={60} {...bind('serve')} />
      <Slide label="Customers who leave each month" min={1} max={50} show={(n) => `${n}%`} {...bind('leave')} /><Slide label="Cost to win a customer" min={0} max={300} {...bind('win')} />
    </div>
  )
}

function Months() {
  const { v, bind } = useNumbers({ cash: 6000, spend: 700, income: 100, growth: 5 }), m = runway(v.cash, v.spend, v.income, v.growth)
  return (
    <div><h3>How long can you keep going?</h3>
      <p className="answer">{m === Infinity ? 'You reach break-even before the money ends' : `${number(m)} months`}</p>
      <p>{m === Infinity ? 'This holds only if income really grows at that rate.' : 'Start looking for income or funding well before the last months.'}</p>
      <Slide label="Money now" min={0} max={50000} step={500} show={number} {...bind('cash')} /><Slide label="Spending each month" min={50} max={5000} step={50} show={number} {...bind('spend')} />
      <Slide label="Income each month" min={0} max={5000} step={50} show={number} {...bind('income')} /><Slide label="Income growth each month" min={0} max={40} show={(n) => `${n}%`} {...bind('growth')} />
    </div>
  )
}

function Ownership() {
  const { v, bind } = useNumbers({ share: 50, rounds: 3, sold: 18, pool: 3 })
  const after = dilute(v.share, Array.from({ length: v.rounds }, () => ({ raised: v.sold, before: 100 - v.sold, pool: v.pool }))), last = after.at(-1) ?? v.share
  return (
    <div><h3>What will you still own?</h3>
      <p className="answer">{number(last)}% after {v.rounds} {v.rounds === 1 ? 'round' : 'rounds'}</p>
      <p>To make that share worth one billion, the company would need a value of {number(valueNeeded(1, last))} billion, before tax and with every share sold.</p>
      <Slide label="Your share at the start" min={1} max={100} show={(n) => `${n}%`} {...bind('share')} /><Slide label="Funding rounds" min={0} max={6} {...bind('rounds')} />
      <Slide label="Share sold in each round" min={5} max={35} show={(n) => `${n}%`} {...bind('sold')} /><Slide label="New shares for staff each round" min={0} max={15} show={(n) => `${n}%`} {...bind('pool')} />
    </div>
  )
}

export function Calculators() {
  return (
    <section aria-labelledby="money-h">
      <h2 id="money-h">Do the maths before the pitch</h2>
      <p>Use any currency. The starting numbers are examples, so replace them with yours.</p>
      <div className="thirds"><Customer /><Months /><Ownership /></div>
      <p className="note">How steep is the climb? Of US companies on Carta that raised a seed round in 2022, <a href="https://www.saastr.com/5-interesting-learnings-from-cartas-q3-2026-data-100b-raised-in-six-months-21-fewer-deals-and-1-in-3-series-a-rounds-is-a-bridge/" rel="noreferrer">26.7% had raised the next priced round after 15 quarters</a>, and those had already found investors once. A billion is a long way past that. We found no reliable figure for the odds, so we give none.</p>
    </section>
  )
}
