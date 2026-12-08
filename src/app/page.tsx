import Link from 'next/link'
import { PagesWithTiles, ProgressPanel } from '@/components/progress'
import { Honest } from '@/components/results'
import { siteAccess } from '@/lib/access'
import { currentUser } from '@/lib/auth0'
import { getProgress } from '@/lib/data'
import { fmt, typeText, whenText } from '@/lib/model'

export default async function Home() {
  // While only the product pages are open, results stay behind sign-in.
  const showResults = siteAccess() !== 'signed-in' || Boolean((await currentUser())?.email)
  const progress = showResults ? await getProgress() : null
  return (
    <>
      <section className="lgv-hero" style={{ margin: 'calc(-1 * var(--space-6)) calc(50% - 50vw) var(--space-6)', padding: 'var(--space-7) calc(50vw - 50%)' }}>
        <h1>Accessibility checks for every UK council website</h1>
        <p>
          LocalGov Vital checks council websites against WCAG 2.2 AA all the time, a few pages at a time, with
          vital-core, an open source checker, and tells each council what to fix first. The rules are public. Councils
          are never ranked.
        </p>
        <form className="lgv-search" action="/councils" method="get" role="search">
          <label htmlFor="q" className="lgv-vh">Council name</label>
          <input className="lgv-input" id="q" name="q" type="search" placeholder="Council name" autoComplete="off" />
          <button className="lgv-btn" type="submit">Find a council</button>
        </form>
      </section>

      {progress && progress.pages > 0 && (
        <section aria-labelledby="h-progress">
          <h2 id="h-progress" style={{ marginTop: 0 }}>What we have checked so far</h2>
          <p className="lgv-measure">
            We check council websites all the time, a few pages at a time, so these numbers grow every hour. There is no
            finish line: each page is checked again on a regular cycle and its newest check is what counts.
          </p>
          <ProgressPanel
            pages={progress.pages}
            sub={`pages checked across ${fmt(progress.councils)} ${progress.councils === 1 ? 'council' : 'councils'}`}
            last={progress.last_checked}
            windows={progress.windows}
            daily={progress.daily}
          />

          <h2>Issues found right now</h2>
          <p className="lgv-measure">
            Pages with at least one issue of each severity, from each page&apos;s newest check. A page stops counting as
            soon as a newer check finds it fixed.
          </p>
          <PagesWithTiles counts={progress.pages_with} />

          <h2>Most recent checks</h2>
          <table className="lgv-table">
            <caption className="lgv-vh">The pages checked most recently</caption>
            <thead>
              <tr><th scope="col">When</th><th scope="col">Council</th><th scope="col">Council type</th><th scope="col">Page</th></tr>
            </thead>
            <tbody>
              {progress.recent.map((r, i) => (
                <tr key={`${r.hostname}${r.path}${i}`}>
                  <td className="lgv-when">{whenText(r.checked)}</td>
                  <td><Link className="lgv-link" href={`/councils/${r.hostname}`}>{r.name}</Link></td>
                  <td>{typeText(r)}</td>
                  <td>{r.path}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Honest />
        </section>
      )}

      <div className="lgv-cols">
        <section>
          <h2>What you get</h2>
          <p>
            Every council gets 50 pages checked again and again: the home page and the pages people use most, found from
            the home page. Registered councils get 100 pages and the full findings, page by page.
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
