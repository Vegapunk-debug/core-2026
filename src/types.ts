export interface CoreEvent {
  id: string
  date: string
  datePrecision: 'day' | 'month' | 'year'
  title: string
  summary: string
  category: string
  entities: string[]
  impact: string
  sources: { url: string; kind: 'primary' | 'secondary' }[]
  vendorClaim: boolean
  confidence: 'high' | 'medium' | 'low'
  verifiedAt: string
}
