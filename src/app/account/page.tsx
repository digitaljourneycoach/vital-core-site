import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { apiConfigured, memberships } from '@/lib/api'
import { isAdmin } from '@/lib/access'
import { currentUser } from '@/lib/auth0'
import { getDirectory, getProgress } from '@/lib/data'
import { fmt, typeText, whenText } from '@/lib/model'
import { chooseEmails, claimCouncil } from './actions'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Your council' }

const ASKED: Record<string, string> = {
  approved: 'Done. Your email address is at the council’s own domain, so you can see its full findings now.',
  pending: 'Thank you. We will check you work for the council or its supplier and email you, usually within two working days.',
  refused: 'We could not link your account to that council. Contact us if you think this is wrong.',
  invalid: 'Choose a council from the list.',
  error: 'Something went wrong. Please try again.',
}

const LEVELS: Record<string, string> = {
  public: '50 pages a month',
  registered: 'Registered: 100 pages a month',
  partner: 'Subscriber: the whole site',
}

export default async function Account({ searchParams }: { searchParams: Promise<{ asked?: string; saved?: string }> }) {
  const user = await currentUser()
  if (!user) redirect('/signed-in-only')
  const { asked, saved } = await searchParams
  const admin = isAdmin(user)
  const [councils, directory, progress] = await Promise.all([
    user.email ? memberships(user.email) : [],
    getDirectory(),
    admin ? getProgress() : null,
  ])
  const linked = new Set(councils.map((c) => c.hostname))
  const checked = [...(progress?.council_list ?? [])].filter((c) => c.pages > 0).sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="lgv-measure">
      <h1>Your council</h1>
      <p className="lgv-muted">Signed in as {user.email ?? user.name}. <a className="lgv-link" href="/auth/logout">Sign out</a></p>
      {asked && ASKED[asked] && <p className="lgv-notice" role="status">{ASKED[asked]}</p>}
      {saved && <p className="lgv-notice" role="status">Saved.</p>}
      {!apiConfigured && <p className="lgv-notice lgv-notice--warning">Accounts are not switched on yet.</p>}

      {admin && (
        <section aria-labelledby="every-council">
          <h2 id="every-council">Every council</h2>
          <p className="lgv-muted">You can read every council’s full findings because your account is on the admin list.</p>
          {checked.length ? (
              <table className="lgv-table">
                <caption className="lgv-vh">Councils with pages checked, by name</caption>
                <thead>
                  <tr><th scope="col">Council</th><th scope="col">Type</th><th scope="col" className="num">Pages checked</th><th scope="col">Last check</th></tr>
                </thead>
                <tbody>
                  {checked.map((c) => (
                    <tr key={c.hostname}>
                      <td><Link className="lgv-link" href={`/account/${c.hostname}`}>{c.name}</Link></td>
                      <td>{typeText(c)}</td>
                      <td className="num">{fmt(c.pages)}</td>
                      <td>{whenText(c.last_checked)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
          ) : (
            <p>No council has pages checked yet.</p>
          )}
          {(directory?.councils.length ?? 0) > 0 && (
            <details style={{ marginTop: 'var(--space-4)' }}>
              <summary>All councils in the register ({fmt(directory!.councils.length)})</summary>
              <ul className="lgv-columns">
                {directory!.councils.map((c) => (
                  <li key={c.hostname}><Link className="lgv-link" href={`/account/${c.hostname}`}>{c.name}</Link></li>
                ))}
              </ul>
            </details>
          )}
        </section>
      )}

      {councils.length > 0 && (
        <>
          <h2>Councils you look after</h2>
          {councils.map((c) => (
            <section key={c.hostname} className="lgv-tile" style={{ marginBottom: 'var(--space-4)' }}>
              <h3 style={{ margin: 0 }}>
                {c.status === 'approved' ? <Link className="lgv-link" href={`/account/${c.hostname}`}>{c.name}</Link> : c.name}
              </h3>
              <p className="lgv-muted" style={{ margin: 'var(--space-2) 0' }}>
                {c.status === 'approved' ? LEVELS[c.level] : c.status === 'pending' ? 'Waiting for us to check' : 'Not linked'}
              </p>
              {c.status === 'approved' && (
                <p style={{ margin: '0 0 var(--space-2)' }}><Link className="lgv-link" href={`/account/${c.hostname}/drupal`}>Connect your Drupal site</Link></p>
              )}
              {c.status === 'approved' && (
                <form action={chooseEmails}>
                  <input type="hidden" name="hostname" value={c.hostname} />
                  <fieldset style={{ border: 0, padding: 0 }}>
                    <legend>Emails</legend>
                    {(['monthly', ...(c.level === 'partner' ? ['weekly'] : []), 'none'] as const).map((v) => (
                      <label key={v} style={{ display: 'block' }}>
                        <input type="radio" name="emails" value={v} defaultChecked={c.emails === v} />{' '}
                        {v === 'monthly' ? 'Monthly results' : v === 'weekly' ? 'Monthly and weekly results' : 'No emails'}
                      </label>
                    ))}
                  </fieldset>
                  <button className="lgv-btn lgv-btn--secondary" type="submit">Save</button>
                </form>
              )}
            </section>
          ))}
        </>
      )}

      <h2>{councils.length ? 'Add another council' : 'Link your account to your council'}</h2>
      <p>
        If your email address is at the council’s own domain, you can see its full findings straight away. Otherwise we
        check first.
      </p>
      <form action={claimCouncil}>
        <label htmlFor="hostname" style={{ display: 'block', fontWeight: 700 }}>Council</label>
        <select className="lgv-input" id="hostname" name="hostname" required defaultValue="">
          <option value="" disabled>Choose a council</option>
          {(directory?.councils ?? []).filter((c) => !linked.has(c.hostname)).map((c) => (
            <option key={c.hostname} value={c.hostname}>{c.name}</option>
          ))}
        </select>{' '}
        <button className="lgv-btn" type="submit">Link</button>
      </form>
    </div>
  )
}
