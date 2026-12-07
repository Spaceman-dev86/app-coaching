import ImagePlaceholder from './ImagePlaceholder'

export default function MediaSlot({
  kind,
  label,
  className,
  src,
}: {
  kind: 'image' | 'video'
  label: string
  className?: string
  /** URL publique (ex. Supabase). */
  src?: string | null
}) {
  if (src) {
    return (
      <div
        className={[
          'relative overflow-hidden rounded-[1.5rem] bg-[#f0ebf5] ring-1 ring-black/8',
          className ?? '',
        ].join(' ')}
      >
        {kind === 'video' ? (
          <video
            src={src}
            className="absolute inset-0 h-full w-full object-cover object-center"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={label}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={label}
            className="absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />
        )}
        {/* Keep min height when absolute media */}
        <div className="min-h-[12rem]" aria-hidden />
      </div>
    )
  }

  return (
    <div
      className={[
        'relative overflow-hidden rounded-[1.5rem] bg-[#f0ebf5] ring-1 ring-black/8',
        className ?? '',
      ].join(' ')}
    >
      <ImagePlaceholder
        label={
          <span className="grid gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#9b6bb8]">
              {kind === 'video' ? 'Emplacement vidéo' : 'Emplacement image'}
            </span>
            <span>{label}</span>
          </span>
        }
        className="h-full min-h-[12rem] rounded-none bg-transparent ring-0"
      />
      {kind === 'video' ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#341c44] shadow-md ring-1 ring-black/10">
            <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden fill="currentColor">
              <path d="M8 5.5v13l11-6.5L8 5.5z" />
            </svg>
          </div>
        </div>
      ) : null}
    </div>
  )
}
