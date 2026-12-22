# Data rules

1. Open and read the source before adding an event. Do not write from memory.
2. Record the date with its precision: day, month or year.
3. Say if the source is primary or secondary, and mark a company's claims about itself.
4. Set confidence to high, medium or low.
5. Write a forecast as a range, with what it assumes and what would prove it wrong.
6. Never publish personal details, company names from job applications, or private work.

`npm run data:check` enforces the format. `npm test` checks that links between files exist. `npm run links` opens every address and is run by hand.

## Files

| File | Holds |
| --- | --- |
| `data/events/*.json` | Every event with sources |
| `data/story.json` | Which milestones belong to which scene |
| `data/atlas.json`, `data/glossary.json` | Types of AI, and plain meanings |
| `data/horizon.json` | Scheduled events, forecasts and open questions |
| `data/study/*.json` | Diagnostic, roadmap, skills, papers and interview questions |
| `data/founder/*.json` | The nine steps and fifteen problems |
| `data/journey/*.json` | Public repositories and suggested projects |
