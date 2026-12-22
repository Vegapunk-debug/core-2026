const PATTERNS = { day: /^\d{4}-\d{2}-\d{2}$/, month: /^\d{4}-\d{2}$/, year: /^\d{4}$/ }
const CATEGORIES = ['idea', 'research', 'model', 'product', 'policy', 'business', 'hardware', 'science', 'safety', 'society']
const CONFIDENCE = ['high', 'medium', 'low']
const SOURCE_KINDS = ['primary', 'secondary']

function isRealDate(value) {
  const [y, m = '01', d = '01'] = value.split('-')
  const iso = `${y}-${m}-${d}`
  const parsed = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(iso)
}

export function checkEvent(event) {
  const errors = []
  const fail = (message) => errors.push(`${event.id ?? '(no id)'}: ${message}`)

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(event.id ?? '')) fail('id must be kebab-case')
  for (const key of ['title', 'summary', 'impact']) {
    if (typeof event[key] !== 'string' || !event[key].trim()) fail(`${key} is missing`)
  }

  const pattern = PATTERNS[event.datePrecision]
  if (!pattern) fail('datePrecision must be day, month or year')
  else if (!pattern.test(event.date ?? '')) fail(`date does not match its precision (${event.datePrecision})`)
  else if (!isRealDate(event.date)) fail('date is not a real date')

  if (!CATEGORIES.includes(event.category)) fail(`unknown category "${event.category}"`)
  if (!Array.isArray(event.entities) || event.entities.length === 0) fail('entities is empty')
  if (!CONFIDENCE.includes(event.confidence)) fail('confidence must be high, medium or low')
  if (typeof event.vendorClaim !== 'boolean') fail('vendorClaim must be true or false')

  if (!Array.isArray(event.sources) || event.sources.length === 0) fail('needs at least one source')
  else {
    for (const source of event.sources) {
      if (!URL.canParse(source.url) || new URL(source.url).protocol !== 'https:') fail(`source must be an https URL: ${source.url}`)
      if (!SOURCE_KINDS.includes(source.kind)) fail(`source kind must be primary or secondary: ${source.url}`)
    }
  }

  if (!PATTERNS.day.test(event.verifiedAt ?? '') || !isRealDate(event.verifiedAt)) fail('verifiedAt must be a real day')
  else if (event.date && event.verifiedAt.slice(0, event.date.length) < event.date) fail('verifiedAt is before the event')

  return errors
}

export function checkAll(events) {
  const errors = events.flatMap(checkEvent)
  const seen = new Set()
  for (const { id } of events) {
    if (seen.has(id)) errors.push(`${id}: duplicate id`)
    seen.add(id)
  }
  return errors
}
