'use client'

import { useCallback, useRef, useState, type ComponentType } from 'react'
import { toPng } from 'html-to-image'

import {
  SoftIconDumbbell,
  SoftIconFlame,
  SoftIconKettlebell,
  SoftIconReps,
  type SoftIconProps,
} from '@/src/components/design/clientPortalSoftIcons'
import { IconDownload } from '@/src/components/ui/icons'
import type { SessionReceiptStats } from '../../lib/client-portal/receiptStats'
import { formatDurationLabel, formatTimeRangeLabel } from '../../lib/client-portal/receiptStats'
import { contrastBrandFg } from '../../lib/coach/clientBrandTheme'

type Props = {
  slug: string
  runId: string
  sessionTitle: string
  programLabel?: string | null
  startedAt: string | null
  finishedAt: string | null
  stats: SessionReceiptStats
  primaryColor: string
  secondaryColor: string
  appName: string
  logoUrl: string | null
  /** Haut gauche = client */
  clientName: string
  clientPhotoUrl: string | null
  /** Bas « Avec » = coach */
  coachName: string
}

function formatDateFr(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function ClientSessionReceiptShare({
  slug: _slug,
  runId,
  sessionTitle,
  programLabel,
  startedAt,
  finishedAt,
  stats,
  primaryColor,
  secondaryColor,
  appName,
  logoUrl,
  clientName,
  clientPhotoUrl,
  coachName,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [shareError, setShareError] = useState<string | null>(null)

  const when = finishedAt || startedAt
  const dateLabel = formatDateFr(when)
  const timeRange = formatTimeRangeLabel(startedAt, finishedAt)
  const durationLabel = formatDurationLabel(stats.durationMin)
  const brandFg = contrastBrandFg(primaryColor)
  const displayName = clientName.trim() || 'Moi'

  const onPickFile = useCallback((file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return
    // Data URL (pas blob) → html-to-image / cacheBust ne casse pas l’export.
    const reader = new FileReader()
    reader.onload = () => {
      const next = typeof reader.result === 'string' ? reader.result : null
      if (!next) return
      setPhotoUrl((prev) => {
        if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev)
        return next
      })
    }
    reader.readAsDataURL(file)
  }, [])

  async function exportPng(): Promise<Blob | null> {
    const node = cardRef.current
    if (!node) return null

    // Inline blob/http imgs en data URL (CORS + blob?cacheBust).
    const imgs = Array.from(node.querySelectorAll('img'))
    const restore: { img: HTMLImageElement; src: string }[] = []
    await Promise.all(
      imgs.map(async (img) => {
        const src = img.currentSrc || img.getAttribute('src') || ''
        if (!src || src.startsWith('data:')) return
        try {
          const res = await fetch(src, { mode: 'cors', credentials: 'omit' })
          if (!res.ok) throw new Error('img fetch failed')
          const blob = await res.blob()
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const r = new FileReader()
            r.onload = () => resolve(String(r.result))
            r.onerror = () => reject(new Error('read failed'))
            r.readAsDataURL(blob)
          })
          restore.push({ img, src })
          img.setAttribute('src', dataUrl)
        } catch {
          // Avatar / logo distant sans CORS : on laisse, toPng peut quand même réussir.
        }
      }),
    )

    // SoftIcons : feDropShadow / url(#id) casse souvent le clone html-to-image.
    const svgFiltered = Array.from(node.querySelectorAll('svg [filter], svg g[filter]'))
    const filterRestore: { el: Element; value: string }[] = []
    for (const el of svgFiltered) {
      const value = el.getAttribute('filter')
      if (!value) continue
      filterRestore.push({ el, value })
      el.removeAttribute('filter')
    }

    try {
      // cacheBust:false — obligatoire avec data/blob (sinon ?t= casse l’URL).
      const dataUrl = await toPng(node, {
        cacheBust: false,
        pixelRatio: 2,
        backgroundColor: '#0c0c0e',
        skipFonts: true,
      })
      const res = await fetch(dataUrl)
      return res.blob()
    } finally {
      for (const { img, src } of restore) img.setAttribute('src', src)
      for (const { el, value } of filterRestore) el.setAttribute('filter', value)
    }
  }

  async function downloadToPhotos() {
    setShareError(null)
    setBusy(true)
    try {
      const blob = await exportPng()
      if (!blob) {
        setShareError('Impossible de générer l’image.')
        return
      }
      const fileName = `seance-${runId.slice(0, 8)}.png`
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      setShareError('Téléchargement impossible — réessaie.')
    } finally {
      setBusy(false)
    }
  }

  async function shareOrDownload() {
    setShareError(null)
    setBusy(true)
    try {
      const blob = await exportPng()
      if (!blob) {
        setShareError('Impossible de générer l’image.')
        return
      }
      const file = new File([blob], `seance-${runId.slice(0, 8)}.png`, {
        type: 'image/png',
      })
      const nav = navigator as Navigator & {
        canShare?: (data?: ShareData) => boolean
        share?: (data: ShareData) => Promise<void>
      }
      if (nav.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
        try {
          await nav.share({
            files: [file],
            title: sessionTitle,
            text: `${sessionTitle} — ${appName}`,
          })
          return
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      setShareError('Partage indisponible — réessaie.')
    } finally {
      setBusy(false)
    }
  }

  const tonnageLabel =
    stats.tonnageKg > 0
      ? `${stats.tonnageKg.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg`
      : '—'
  const kcalLabel = stats.kcal != null ? `${stats.kcal}` : '—'
  const repsLabel = stats.totalReps > 0 ? String(stats.totalReps) : '—'
  const exoLabel =
    stats.exerciseCount > 0
      ? stats.setsDone > 0
        ? `${stats.exerciseCount} · ${stats.setsDone} séries`
        : String(stats.exerciseCount)
      : '—'

  return (
    <div className="mx-auto grid w-full max-w-md gap-4">
      <div className="relative">
        <button
          type="button"
          disabled={busy}
          onClick={() => void downloadToPhotos()}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white shadow-da-sm ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-black/60 disabled:opacity-50"
          aria-label="Enregistrer dans Photos"
          title="Enregistrer dans Photos"
        >
          <IconDownload size={18} />
        </button>
      <div
        ref={cardRef}
        className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl shadow-da-md"
        style={{
          background: photoUrl
            ? undefined
            : `linear-gradient(160deg, ${primaryColor} 0%, ${secondaryColor} 55%, #0c0c0e 100%)`,
        }}
      >
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/80" />

        <div className="relative z-10 flex h-full flex-col px-5 pb-5 pt-6 text-white">
          <div className="flex items-center gap-3">
            {clientPhotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={clientPhotoUrl}
                alt=""
                className="h-11 w-11 rounded-full object-cover ring-2 ring-white/30"
              />
            ) : (
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-extrabold ring-2 ring-white/30"
                style={{ backgroundColor: primaryColor, color: brandFg }}
              >
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{displayName}</p>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
                Terminée
              </p>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold text-white/75">
              {[dateLabel, timeRange, durationLabel].filter(Boolean).join(' · ')}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight">
              {sessionTitle}
            </h1>
            {programLabel ? (
              <p className="mt-1 text-sm font-medium text-white/70">{programLabel}</p>
            ) : null}
          </div>

          {stats.muscleGroups.length > 0 ? (
            <div className="mt-4">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-white/55">
                Groupes musculaires
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug text-white/90">
                {stats.muscleGroups.join(' · ')}
              </p>
            </div>
          ) : null}

          <div className="mt-auto grid gap-3 pt-8">
            <div className="grid grid-cols-2 gap-3">
              <StatCell Icon={SoftIconKettlebell} label="Charge" value={tonnageLabel} />
              <StatCell Icon={SoftIconFlame} label="Kcal" value={kcalLabel} />
              <StatCell Icon={SoftIconReps} label="Reps" value={repsLabel} />
              <StatCell Icon={SoftIconDumbbell} label="Exercices" value={exoLabel} />
            </div>
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wide text-white/50">
                  Avec
                </p>
                <p className="truncate text-sm font-bold">{coachName || appName}</p>
              </div>
              <div className="flex items-center gap-2">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoUrl} alt="" className="h-8 w-8 rounded-lg object-contain" />
                ) : null}
                <p className="max-w-[8rem] truncate text-right text-xs font-extrabold tracking-wide">
                  {appName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          onPickFile(e.target.files?.[0] ?? null)
          e.target.value = ''
        }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          onPickFile(e.target.files?.[0] ?? null)
          e.target.value = ''
        }}
      />

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm font-bold text-[color:var(--fg)] shadow-da-sm"
        >
          Photo
        </button>
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm font-bold text-[color:var(--fg)] shadow-da-sm"
        >
          Galerie
        </button>
      </div>

      {shareError ? (
        <p className="text-center text-sm font-semibold text-red-400">{shareError}</p>
      ) : null}

      <button
        type="button"
        disabled={busy}
        onClick={() => void shareOrDownload()}
        className="rounded-xl px-4 py-3.5 text-sm font-bold on-brand shadow-da-sm disabled:opacity-50"
        style={{ backgroundColor: primaryColor }}
      >
        {busy ? 'Préparation…' : 'Partager'}
      </button>
    </div>
  )
}

function StatCell({
  Icon,
  label,
  value,
}: {
  Icon: ComponentType<SoftIconProps>
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15 backdrop-blur-[2px]">
      <div className="flex items-center gap-2">
        <Icon size={22} />
        <p className="text-[10px] font-extrabold uppercase tracking-wide text-white/55">{label}</p>
      </div>
      <p className="mt-1 text-lg font-extrabold tabular-nums tracking-tight">{value}</p>
    </div>
  )
}
