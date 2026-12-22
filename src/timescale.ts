export interface Stratum {
  id: string
  name: string
  from: number
  to: number
  height: number
  color: string
  grain: number
}

// Heights are editorial: recent years get more room than their share of time.
// Era boundaries are teaching aids, not agreed dates.
export const STRATA: Stratum[] = [
  { id: 'origins', name: 'Origins', from: 1940, to: 1956, height: 2.2, color: '#2C3A37', grain: 5 },
  { id: 'symbolic', name: 'Symbolic AI', from: 1956, to: 1974, height: 2.4, color: '#2447B8', grain: 9 },
  { id: 'winters', name: 'AI winters', from: 1974, to: 1993, height: 2.0, color: '#A9B4AE', grain: 3 },
  { id: 'learning', name: 'Machine learning', from: 1993, to: 2012, height: 2.4, color: '#1F7A5C', grain: 12 },
  { id: 'deep', name: 'Deep learning', from: 2012, to: 2017, height: 2.4, color: '#D9A21B', grain: 7 },
  { id: 'transformers', name: 'Transformers', from: 2017, to: 2022.9, height: 2.6, color: '#3E5F57', grain: 16 },
  { id: 'generative', name: 'Generative AI', from: 2022.9, to: 2026, height: 2.8, color: '#D6402B', grain: 10 },
  { id: 'year-2026', name: '2026', from: 2026, to: 2027, height: 7.2, color: '#C9BE9C', grain: 24 },
]

export const CORE_HEIGHT = STRATA.reduce((sum, s) => sum + s.height, 0)

export function stratumBase(id: string): number {
  let y = 0
  for (const s of STRATA) {
    if (s.id === id) return y
    y += s.height
  }
  throw new Error(`Unknown stratum: ${id}`)
}

/** Turns YYYY, YYYY-MM or YYYY-MM-DD into a decimal year. Imprecise dates sit mid-period. */
export function decimalYear(date: string): number {
  const [year, month, day] = date.split('-').map(Number)
  if (month === undefined) return year + 0.5
  const start = Date.UTC(year, 0, 1)
  const at = day === undefined ? Date.UTC(year, month - 1, 15) : Date.UTC(year, month - 1, day)
  return year + (at - start) / (Date.UTC(year + 1, 0, 1) - start)
}

export function heightAt(year: number): number {
  let y = 0
  for (const s of STRATA) {
    if (year < s.to) return y + (Math.max(0, year - s.from) / (s.to - s.from)) * s.height
    y += s.height
  }
  return y
}

export function yearAt(height: number): number {
  let y = 0
  for (const s of STRATA) {
    if (height < y + s.height) return s.from + (Math.max(0, height - y) / s.height) * (s.to - s.from)
    y += s.height
  }
  return STRATA[STRATA.length - 1].to
}
