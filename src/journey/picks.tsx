import portfolio from '../../data/portfolio.json'

export function Picks() {
  return (
    <section aria-labelledby="picks-h">
      <h2 id="picks-h">Two to look at first</h2>
      <div className="thirds">
        {portfolio.picks.map((p) => (
          <div key={p.repo}>
            <p className="pick"><a href={p.url} rel="noreferrer">{p.repo.replaceAll('-', ' ')}</a></p>
            <p>{p.kind}. {p.why}</p>
            <h3>What the repository shows</h3>
            <ul className="bullets">{p.evidence.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        ))}
      </div>
      <p className="note">{portfolio.note} Reviewed {portfolio.reviewedAt}.</p>
    </section>
  )
}
