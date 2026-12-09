'use client'

import { useActionState } from 'react'
import { makeKey, type MakeState } from './actions'

/** Makes a site key and shows it once. Works as a plain form without JavaScript. */
export function MakeKey({ hostname }: { hostname: string }) {
  const [state, action, pending] = useActionState<MakeState, FormData>(makeKey, {})
  return (
    <>
      {state.key && (
        <div className="lgv-notice" role="status">
          <p style={{ marginTop: 0 }}><strong>Your new key. Copy it now: we only show it once.</strong></p>
          <p><code style={{ wordBreak: 'break-all' }}>{state.key}</code></p>
          <p style={{ marginBottom: 0 }}>Keep it as a secret on your hosting (for example a Pantheon or Acquia secret) and choose it in Drupal under Configuration, Web services, Insight.</p>
        </div>
      )}
      {state.error && <p className="lgv-notice" role="alert">{state.error}</p>}
      <form action={action}>
        <input type="hidden" name="hostname" value={hostname} />
        <label htmlFor="label" style={{ display: 'block', fontWeight: 700 }}>What is it for?</label>
        <input className="lgv-input" id="label" name="label" defaultValue="Live site" maxLength={100} />{' '}
        <button className="lgv-btn" type="submit" disabled={pending}>Make a key</button>
      </form>
    </>
  )
}
