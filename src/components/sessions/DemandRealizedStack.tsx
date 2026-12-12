import {
  complianceDotClass,
  complianceLabel,
  complianceTextClass,
  type ComplianceLevel,
  type PlanFicheRealizedLine,
} from '@/src/lib/sessions/runCompositionView'

export function LevelDot({ level }: { level: ComplianceLevel }) {
  if (level === 'neutre') return null
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] ${complianceTextClass(level)}`}>
      <span className={`inline-block h-2 w-2 rounded-full ${complianceDotClass(level)}`} />
      {complianceLabel(level)}
    </span>
  )
}

export function DemandRealizedStack({
  demand,
  realized,
}: {
  demand: { text: string; coachNote?: string | null }
  realized: PlanFicheRealizedLine
}) {
  return (
    <div className="mt-1 space-y-0.5">
      <p className="whitespace-pre-line text-xs italic text-[color:var(--muted)]">{demand.text}</p>
      {demand.coachNote ? (
        <p className="text-xs italic text-[color:var(--muted)]">{demand.coachNote}</p>
      ) : null}

      {realized.summary ? (
        <p className="text-xs font-bold text-[color:var(--fg)]">{realized.summary}</p>
      ) : null}

      {realized.rows.length ? (
        <ul className="space-y-0.5">
          {realized.rows.map((row, i) => (
            <li key={i} className="text-xs font-bold text-[color:var(--fg)]">
              {row.text}
            </li>
          ))}
        </ul>
      ) : !realized.summary ? (
        <p className="text-xs font-bold text-[color:var(--fg)]">—</p>
      ) : null}
    </div>
  )
}
