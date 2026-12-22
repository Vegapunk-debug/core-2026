/** Profit from one customer over the time they stay, compared with what it cost to win them. */
export function unitEconomics(price: number, costToServe: number, lossPerMonth: number, costToWin: number) {
  const margin = price - costToServe, months = lossPerMonth > 0 ? 100 / lossPerMonth : Infinity, lifetime = margin * Math.min(months, 60)
  return { margin, months: Math.min(months, 60), lifetime, ratio: costToWin > 0 ? lifetime / costToWin : Infinity, payback: margin > 0 ? costToWin / margin : Infinity }
}

/** Months until the money runs out. Income may grow each month, so it can also last forever. */
export function runway(cash: number, spend: number, income: number, growth: number): number {
  let left = cash, earning = income
  for (let month = 0; month < 120; month++) {
    if (earning >= spend) return Infinity
    if (left < spend - earning) return month + left / (spend - earning)
    left -= spend - earning
    earning *= 1 + growth / 100
  }
  return Infinity
}

export interface Round { raised: number; before: number; pool: number }

/** Your share after each funding round. New shares for investors and staff shrink everyone else's part. */
export function dilute(share: number, rounds: Round[]): number[] {
  let now = share
  return rounds.map((r) => (now *= (1 - (r.before + r.raised > 0 ? r.raised / (r.before + r.raised) : 0)) * (1 - r.pool / 100)))
}

/** What a share of a company is worth on paper. */
export const stake = (companyValue: number, share: number) => (companyValue * share) / 100
export const valueNeeded = (goal: number, share: number) => (share > 0 ? (goal * 100) / share : Infinity)
