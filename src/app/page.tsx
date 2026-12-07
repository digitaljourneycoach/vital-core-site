import Link from 'next/link'

export default function Home() {
  return (
    <>
      <section className="lgv-hero" style={{ margin: 'calc(-1 * var(--space-6)) calc(50% - 50vw) var(--space-6)', padding: 'var(--space-7) calc(50vw - 50%)' }}>
        <h1>Monthly accessibility checks for every UK council website</h1>
        <p>
          LocalGov Vital checks council websites against WCAG 2.2 AA each month with vital-core, an open source checker,
          and tells each council what to fix first. The rules are public. Councils are never ranked.
        </p>
        <form className="lgv-search" action="/councils" method="get" role="search">
          <label htmlFor="q" className="lgv-vh">Council name</label>
          <input className="lgv-input" id="q" name="q" type="search" placeholder="Council name" autoComplete="off" />
          <button className="lgv-btn" type="submit">Find a council</button>
        </form>
      </section>

      <div className="lgv-cols">
        <section>
          <h2>What you get</h2>
          <p>
            Every council gets a monthly check of 50 pages: the home page and the pages people use most, found from the
            home page. Registered councils get 100 pages and the full findings.
          </p>
          <p><Link className="lgv-link" href="/register">Register your council</Link></p>
        </section>
        <section>
          <h2>How we check</h2>
          <p>
            A slow, steady crawl spread over the month, one page at a time per council, with a user agent that says who
            we are. Results use axe-core's own severity names: Critical, Serious, Moderate and Minor.
          </p>
          <p><Link className="lgv-link" href="/how-we-check">The rules we use</Link></p>
        </section>
        <section>
          <h2>Who runs it</h2>
          <p>
            LocalGov Vital is run for the Open Digital Cooperative in partnership with Mike Gifford, who created
            vital-core.
          </p>
          <p><Link className="lgv-link" href="/about">About LocalGov Vital</Link></p>
        </section>
      </div>
    </>
  )
}
