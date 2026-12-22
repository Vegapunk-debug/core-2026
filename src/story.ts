export interface Chapter { stratum: string; heading: string; body: string }

export const CHAPTERS: Chapter[] = [
  { stratum: 'origins', heading: 'Could a machine think?', body: 'Before there was a field called AI, there was a question. People had just built the first computers, and a few of them wondered whether a machine could do more than sums.' },
  { stratum: 'symbolic', heading: 'Writing the rules by hand', body: 'Early researchers tried to write thinking down as rules, the way a recipe lists steps. Others built machines that learned from examples instead. Both ideas are still with us.' },
  { stratum: 'winters', heading: 'The money ran out, twice', body: 'AI had promised more than it could deliver. Funding fell sharply, in periods now called AI winters. Quietly, one key idea survived: let a network correct its own mistakes.' },
  { stratum: 'learning', heading: 'Learning from data', body: 'Instead of being told the rules, programs began to find patterns in examples. A spam filter works this way: show it enough junk mail and it learns what junk looks like.' },
  { stratum: 'deep', heading: 'Bigger networks, better eyes', body: 'Networks with many layers, trained on huge collections of pictures using graphics chips, became much better at recognising what was in a photo. This is called deep learning.' },
  { stratum: 'transformers', heading: 'Paying attention', body: 'A new design called the transformer let a program weigh every word in a sentence against every other word. Most of today’s chatbots are built on it.' },
  { stratum: 'generative', heading: 'AI anyone could talk to', body: 'In late 2022 a chat box put these models in front of the public. You typed a question in ordinary words and got an answer back in ordinary words.' },
  { stratum: 'year-2026', heading: 'The year AI started doing the work', body: 'In 2026 the big releases were less about chatting and more about finishing jobs: writing software, using a computer, checking their own work. Governments also stepped in.' },
]
