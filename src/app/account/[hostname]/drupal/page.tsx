import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { canRead, siteKeys } from '@/lib/api'
import { currentUser } from '@/lib/auth0'
import { getDirectory } from '@/lib/data'
import { isHostname, whenText } from '@/lib/model'
import { revokeKey } from './actions'
import { MakeKey } from './make-key'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Connect your Drupal site', robots: { index: false } }

type Props = { params: Promise<{ hostname: string }> }

export default async function DrupalKeys({ params }: Props) {
  const { hostname } = await params
  if (!isHostname(hostname)) notFound()
  const user = await currentUser()
  if (!user?.email) redirect('/signed-in-only')
  if (!(await canRead(user, hostname))) redirect('/account')
  const [result, directory] = await Promise.all([siteKeys(user, hostname), getDirectory()])
  const name = directory?.councils.find((c) => c.hostname === hostname)?.name || hostname
  const keys = result?.keys ?? []

  return (
    <div className="lgv-measure">
      <p className="lgv-breadcrumb"><Link className="lgv-link" href={`/account/${hostname}`}>{name}</Link></p>
      <h1>Connect your Drupal site</h1>
      <p>
        The free <strong>insight_vital</strong> module shows {name}&apos;s findings inside Drupal: what to fix first on a
        dashboard, and the issues on each page while you edit it. It needs <strong>insight_core</strong> and the Key
        module, and works with LocalGov Drupal on Drupal 10.3 or 11.
      </p>
      <ol>
        <li>Make a key below.</li>
        <li>Store it as a secret on your hosting, or in the Key module.</li>
        <li>Install insight_core and insight_vital, then choose the key under Configuration, Web services, Insight.</li>
      </ol>
      <p>A key only reads this council&apos;s findings and asks for pages to be checked again. Anyone with it can do that, so keep it secret and revoke it if it leaks.</p>

      <h2>Make a key</h2>
      <MakeKey hostname={hostname} />

      <h2>Keys</h2>
      {!result ? (
        <p className="lgv-notice">Keys are not switched on yet.</p>
      ) : keys.length === 0 ? (
        <p>No keys yet.</p>
      ) : (
        <table className="lgv-table">
          <thead>
            <tr><th scope="col">For</th><th scope="col">Ends</th><th scope="col">Made</th><th scope="col">Last used</th><th scope="col"><span className="lgv-visually-hidden">Action</span></th></tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k.id}>
                <td>{k.label}</td>
                <td><code>…{k.hint}</code></td>
                <td>{whenText(k.created)}</td>
                <td>{k.last_used ? whenText(k.last_used) : 'Never'}</td>
                <td>
                  <form action={revokeKey}>
                    <input type="hidden" name="hostname" value={hostname} />
                    <input type="hidden" name="id" value={k.id} />
                    <button className="lgv-btn lgv-btn--secondary" type="submit">Revoke<span className="lgv-visually-hidden"> {k.label}</span></button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
