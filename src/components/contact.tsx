/** The contact address comes from CONTACT_EMAIL; nothing shows until it is set. */
export function Contact({ subject }: { subject: string }) {
  const email = process.env.CONTACT_EMAIL
  if (!email) return null
  return <a className="lgv-link" href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>{email}</a>
}
