'use client'

import {
  useEffect,
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

import {
  SoftIconFlame,
  SoftIconHourglass,
  SoftIconKettlebell,
  SoftIconReps,
  SoftIconScale,
} from '@/src/components/design/clientPortalSoftIcons'
import {
  clientPortalBrandStyle,
  readableBrandInk,
} from '@/src/lib/coach/clientBrandTheme'
import {
  filterExtraSetUnits,
  type ClientUnitOption,
} from '@/src/lib/client-portal/loadClientUnits'
import type { RealizedSet, SnapshotExercise } from '../../lib/client-portal/sessionRuns'

type Props = {
  item: SnapshotExercise
  setIndex: number
  initial: RealizedSet
  primaryColor: string
  /** Unités coach + plateforme (filtre hors reps/charge/RPE). */
  units?: ClientUnitOption[]
  /** Affiche que le repos tourne déjà derrière (player). */
  restRunning?: boolean
  onConfirm: (set: RealizedSet) => void
  onCancel: () => void
}

function FieldLabel({
  icon,
  children,
}: {
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[color:var(--fg)]">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center [&_svg]:max-h-5 [&_svg]:max-w-5">
        {icon}
      </span>
      {children}
    </span>
  )
}

export function ClientSetLogPopup({
  item,
  setIndex,
  initial,
  primaryColor,
  units = [],
  restRunning = false,
  onConfirm,
  onCancel,
}: Props) {
  const titleId = useId()
  const extraUnits = useMemo(() => filterExtraSetUnits(units), [units])
  const [reps, setReps] = useState(initial.reps ?? '')
  const [load, setLoad] = useState(initial.load ?? '')
  const [rpe, setRpe] = useState(initial.rpe ?? '')
  const [note, setNote] = useState(initial.note ?? '')
  const [extraUnitId, setExtraUnitId] = useState(initial.extra?.unit_id ?? '')
  const [extraValue, setExtraValue] = useState(initial.extra?.value ?? '')

  useEffect(() => {
    setReps(initial.reps ?? '')
    setLoad(initial.load ?? '')
    setRpe(initial.rpe ?? '')
    setNote(initial.note ?? '')
    setExtraUnitId(initial.extra?.unit_id ?? '')
    setExtraValue(initial.extra?.value ?? '')
  }, [initial, setIndex])

  const showReps =
    (item.reps != null && String(item.reps).trim() !== '' && String(item.reps) !== '0') ||
    Boolean(initial.reps)
  const showLoad =
    Boolean(item.load) || Boolean(initial.load) || Boolean(item.tracks_external_load)
  const showRpe = item.rpe != null || Boolean(initial.rpe)
  const titleColor = readableBrandInk(primaryColor)
  const selectedExtra = extraUnits.find((u) => u.id === extraUnitId) ?? null
  const showExtraValue = Boolean(extraUnitId)

  function submit(e: FormEvent) {
    e.preventDefault()
    const extra =
      selectedExtra && extraValue.trim()
        ? {
            unit_id: selectedExtra.id,
            unit_key: selectedExtra.key,
            label: selectedExtra.label,
            short_label: selectedExtra.shortLabel,
            value: extraValue.trim(),
          }
        : null
    onConfirm({
      reps: showReps ? reps.trim() || null : null,
      load: showLoad ? load.trim() || null : null,
      rpe: showRpe ? rpe.trim() || null : null,
      note: note.trim() || null,
      done: true,
      extra,
    })
  }

  if (typeof document === 'undefined') return null

  const themeAttr = document.querySelector('[data-theme]')?.getAttribute('data-theme')
  const fieldClass =
    'h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--page-bg)] px-3 text-[15px] font-semibold text-[color:var(--fg)] outline-none focus:border-[var(--brand)]'

  const demandChips: { icon: ReactNode; text: string }[] = []
  if (item.sets != null && item.sets !== '') {
    demandChips.push({ icon: <SoftIconReps size={18} />, text: `${item.sets} séries` })
  }
  if (item.reps != null && item.reps !== '') {
    demandChips.push({ icon: <SoftIconReps size={18} />, text: `${item.reps} reps` })
  }
  if (item.load) {
    demandChips.push({ icon: <SoftIconKettlebell size={18} />, text: String(item.load) })
  }
  if (item.rpe != null) {
    demandChips.push({ icon: <SoftIconFlame size={18} />, text: `RPE ${item.rpe}` })
  }
  if (item.rest_time) {
    demandChips.push({
      icon: <SoftIconHourglass size={18} />,
      text: `repos ${item.rest_time}`,
    })
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-[max(1rem,env(safe-area-inset-top))] pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.75rem))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-theme={themeAttr || undefined}
      style={clientPortalBrandStyle(primaryColor) as CSSProperties}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Fermer"
        onClick={onCancel}
      />
      <form
        onSubmit={submit}
        className="no-scrollbar relative z-10 max-h-[min(78dvh,34rem)] w-full max-w-sm overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-da-md"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
              Série {setIndex + 1}
            </p>
            <h3
              id={titleId}
              className="truncate text-base font-extrabold leading-tight"
              style={{ color: titleColor }}
            >
              {item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="shrink-0 rounded-lg px-1.5 py-0.5 text-sm font-bold text-[color:var(--muted)] hover:bg-[var(--accent)]"
          >
            ✕
          </button>
        </div>

        <div className="mt-2.5 grid gap-2">
          <div className="rounded-xl bg-[var(--accent)]/45 px-2.5 py-2 ring-1 ring-[var(--border)]">
            <p className="text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
              Demandé
            </p>
            {demandChips.length ? (
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                {demandChips.map((chip) => (
                  <span
                    key={chip.text}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[color:var(--fg)]"
                  >
                    <span className="flex h-4 w-4 items-center justify-center [&_svg]:max-h-4 [&_svg]:max-w-4">
                      {chip.icon}
                    </span>
                    {chip.text}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-[12px] font-semibold text-[color:var(--fg)]">—</p>
            )}
          </div>

          {restRunning ? (
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[color:var(--muted)]">
              <SoftIconHourglass size={16} />
              Repos en cours
            </p>
          ) : null}

          <p className="text-[9px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
            Réalisé
          </p>

          {showReps ? (
            <label className="grid gap-1">
              <FieldLabel icon={<SoftIconReps size={20} />}>Reps</FieldLabel>
              <input
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                inputMode="numeric"
                className={fieldClass}
                style={{ caretColor: primaryColor }}
                autoFocus
              />
            </label>
          ) : null}

          {showLoad ? (
            <label className="grid gap-1">
              <FieldLabel icon={<SoftIconKettlebell size={20} />}>Charge</FieldLabel>
              <input
                value={load}
                onChange={(e) => setLoad(e.target.value)}
                inputMode="decimal"
                placeholder={item.load ? String(item.load) : 'ex. 60'}
                className={fieldClass}
                style={{ caretColor: primaryColor }}
                autoFocus={!showReps}
              />
            </label>
          ) : null}

          {showRpe ? (
            <label className="grid gap-1">
              <FieldLabel icon={<SoftIconFlame size={20} />}>RPE</FieldLabel>
              <input
                value={rpe}
                onChange={(e) => setRpe(e.target.value)}
                inputMode="decimal"
                className={fieldClass}
                style={{ caretColor: primaryColor }}
                autoFocus={!showReps && !showLoad}
              />
            </label>
          ) : null}

          {extraUnits.length ? (
            <div className="grid gap-1.5 rounded-xl bg-[var(--accent)]/30 px-2.5 py-2 ring-1 ring-[var(--border)]">
              <FieldLabel icon={<SoftIconScale size={20} />}>Autre unité</FieldLabel>
              <select
                value={extraUnitId}
                onChange={(e) => {
                  setExtraUnitId(e.target.value)
                  if (!e.target.value) setExtraValue('')
                }}
                className={fieldClass}
              >
                <option value="">Aucune (optionnel)</option>
                {extraUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                    {u.shortLabel && u.shortLabel !== u.label ? ` (${u.shortLabel})` : ''}
                  </option>
                ))}
              </select>
              {showExtraValue ? (
                <input
                  value={extraValue}
                  onChange={(e) => setExtraValue(e.target.value)}
                  inputMode={
                    selectedExtra?.valueMode === 'time'
                      ? 'text'
                      : selectedExtra?.valueMode === 'text'
                        ? 'text'
                        : 'decimal'
                  }
                  placeholder={
                    selectedExtra?.shortLabel
                      ? `Valeur (${selectedExtra.shortLabel})`
                      : 'Valeur'
                  }
                  className={fieldClass}
                  style={{ caretColor: primaryColor }}
                />
              ) : null}
            </div>
          ) : null}

          {!showReps && !showLoad && !showRpe && !extraUnits.length ? (
            <p className="text-[13px] text-[color:var(--muted)]">
              Pas de champs série. Valide pour marquer la série.
            </p>
          ) : null}

          <label className="grid gap-1">
            <span className="text-[13px] font-semibold text-[color:var(--fg)]">Note</span>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optionnel"
              className={fieldClass}
              style={{ caretColor: primaryColor }}
            />
          </label>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[var(--border)] bg-[var(--accent)]/40 px-3 py-2.5 text-[13px] font-bold text-[color:var(--fg)]"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="rounded-xl px-3 py-2.5 text-[13px] font-bold on-brand shadow-da-sm"
            style={{ backgroundColor: primaryColor }}
          >
            Valider
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
