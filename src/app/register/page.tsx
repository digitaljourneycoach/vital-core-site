import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Register your council' }

export default function Register() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>Register your council</h1>
      <p>Registering is free for anyone who works for a UK council or looks after its website.</p>
      <table className="lgv-table">
        <caption>What each level includes</caption>
        <thead>
          <tr><th scope="col"><span className="lgv-vh">What</span></th><th scope="col">Every council</th><th scope="col">Registered</th><th scope="col">Subscriber</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">Pages each month</th><td>50</td><td>100</td><td>Whole site</td></tr>
          <tr><th scope="row">Weekly check of most used pages</th><td>No</td><td>No</td><td>Up to 100</td></tr>
          <tr><th scope="row">Search Console to choose pages</th><td>No</td><td>Yes</td><td>Yes, up to 2,000 pages</td></tr>
          <tr><th scope="row">Findings</th><td>Counts and top issues</td><td>Full, page by page</td><td>Full, page by page</td></tr>
          <tr><th scope="row">Email</th><td>No</td><td>Monthly</td><td>Monthly and weekly</td></tr>
          <tr><th scope="row">Drupal module</th><td>No</td><td>Yes</td><td>Yes</td></tr>
        </tbody>
      </table>
      <p style={{ marginTop: 'var(--space-5)' }}>
        <a className="lgv-btn" href="/auth/login?screen_hint=signup&amp;returnTo=/account">Create an account</a>
      </p>
      <p>Already registered? <a href="/auth/login?returnTo=/account">Sign in</a>. Want the whole site checked? <Link href="/subscribe">Subscriptions</Link>.</p>
    </div>
  )
}
