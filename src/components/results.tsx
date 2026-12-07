import { SEVERITIES, SEVERITY_LABELS, type IssueTypes, type Severity } from '@/lib/model'

export function SeverityTag({ severity }: { severity: Severity }) {
  return <span className={`lgv-tag lgv-tag--${severity}`}>{SEVERITY_LABELS[severity]}</span>
}

export function IssueTiles({ types }: { types: IssueTypes }) {
  return (
    <div className="lgv-tiles">
      {SEVERITIES.map((s) => (
        <div className="lgv-tile" key={s}>
          <p className="lgv-tile__label"><SeverityTag severity={s} /> issue types</p>
          <p className="lgv-tile__value">{types[s]}</p>
        </div>
      ))}
    </div>
  )
}

export function Honest() {
  return (
    <p className="lgv-honest">
      Automated checks find roughly a third of accessibility barriers. A clean result is a floor, not a finish line:
      the regulations also need manual testing and an accessibility statement.
    </p>
  )
}
