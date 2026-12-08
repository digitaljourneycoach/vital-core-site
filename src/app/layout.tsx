import type { Metadata } from 'next'
import Link from 'next/link'
import '../../design/tokens.css'
import '../../design/lgv.css'
import './site.css'
import { currentUser } from '@/lib/auth0'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_BASE_URL || 'https://localgovvital.org'),
  title: { default: 'LocalGov Vital', template: '%s | LocalGov Vital' },
  description: 'Automated accessibility checks of UK council websites, all the time, with the rules in public.',
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico' }], apple: '/apple-touch-icon.png' },
  robots: process.env.SITE_ACCESS === 'public' ? undefined : { index: false, follow: false },
}

// Pre-paint: the stored theme, and a class so the theme button shows only with JavaScript.
const themeScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('lgv-theme');if(t==='light'||t==='dark')d.setAttribute('data-theme',t)}catch(e){}document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.lgv-theme');if(!b)return;var dark=d.getAttribute('data-theme')==='dark'||(!d.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme: dark)').matches);var n=dark?'light':'dark';d.setAttribute('data-theme',n);try{localStorage.setItem('lgv-theme',n)}catch(e){}})})();`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser()
  return (
    <html lang="en-GB">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="lgv-skip" href="#main">Skip to main content</a>
        <header className="lgv-header">
          <div className="lgv-page lgv-header__bar">
            <Link className="lgv-logo" href="/">
              <img src="/brand/lgv-wordmark.svg" alt="LocalGov Vital home" width={125} height={56} />
            </Link>
            <nav className="lgv-nav" aria-label="Main">
              <Link href="/councils">Find a council</Link>
              <Link href="/how-we-check">How we check</Link>
              <Link href="/register">Register</Link>
              {user ? <Link href="/account">Your council</Link> : <a href="/auth/login">Sign in</a>}
            </nav>
            <button type="button" className="lgv-theme">Light or dark</button>
          </div>
        </header>
        <main id="main" className="lgv-page">
          {children}
        </main>
        <footer className="lgv-footer">
          <div className="lgv-page">
            <div className="lgv-footer__cols">
              <div>
                <h2>LocalGov Vital</h2>
                <p>Automated accessibility checks for UK councils, all the time. A floor, not a finish line.</p>
              </div>
              <div>
                <h2>About</h2>
                <ul>
                  <li><Link href="/about">Who runs it</Link></li>
                  <li><Link href="/how-we-check">How we check</Link></li>
                  <li><Link href="/checker">Our checker</Link></li>
                </ul>
              </div>
              <div>
                <h2>This site</h2>
                <ul>
                  <li><Link href="/accessibility">Accessibility statement</Link></li>
                  <li><Link href="/privacy">Privacy</Link></li>
                  <li><a href="https://github.com/digitaljourneycoach/vital-core-site">Source code (AGPL-3.0)</a></li>
                </ul>
              </div>
            </div>
            <p className="lgv-powered">
              Run for the Open Digital Cooperative in partnership with Mike Gifford, founder of vital-core.
              Managed by Digital Journey Coach.
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
