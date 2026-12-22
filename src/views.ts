export interface View { id: string; name: string; href: string; about: string; shape: string }

export const VIEWS: View[] = [
  { id: 'story', name: 'Story', href: './#story', about: 'How AI got here, in nine scenes', shape: '' },
  { id: '2026', name: '2026', href: './#2026', about: 'Every major event of the year', shape: 'year' },
  { id: 'atlas', name: 'Atlas', href: './#atlas', about: 'All the types of AI, side by side', shape: 'atlas' },
  { id: 'lab', name: 'Lab', href: './lab.html', about: 'Eight experiments you can change', shape: 'lab' },
  { id: 'horizon', name: 'Horizon', href: './#horizon', about: 'What may come in 2027', shape: 'futures' },
  { id: 'study', name: 'Study', href: './study.html', about: 'An 18-month learning plan', shape: 'study' },
  { id: 'founder', name: 'Founder', href: './founder.html', about: 'From an idea to a first customer', shape: 'founder' },
  { id: 'journey', name: 'Journey', href: './journey.html', about: 'Real projects, real dates', shape: 'journey' },
  { id: 'evidence', name: 'Evidence', href: './evidence.html', about: 'Every claim and its source', shape: 'evidence' },
]
