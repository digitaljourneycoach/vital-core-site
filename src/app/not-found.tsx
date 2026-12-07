import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>Page not found</h1>
      <p>If you typed the address, check it is correct. Or <Link href="/councils">find a council</Link>.</p>
    </div>
  )
}
