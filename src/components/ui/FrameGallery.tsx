'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

export interface FrameGalleryProps {
  images: string[]
  title: string
  /** Accessible name for the thumbnail group */
  groupLabel: string
  aspect?: 'wide' | 'video'
  /** Text pinned to the top-left corner of the frame */
  stamp?: string
  priority?: boolean
  className?: string
}

/**
 * One large rounded frame and a strip of thumbnails underneath.
 * Plain buttons swap the frame; no autoplay, no lightbox.
 */
export function FrameGallery({ images, title, groupLabel, aspect = 'wide', stamp, priority = false, className }: FrameGalleryProps) {
  const [active, setActive] = useState(0)
  const total = images.length

  return (
    <figure className={className}>
      <div className={cn('relative overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--surface)]', aspect === 'wide' ? 'aspect-[16/10]' : 'aspect-video')}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, images ship pre-optimised */}
        <img
          src={images[active]}
          alt={`${title} — ${active + 1}/${total}`}
          width={1600}
          height={1000}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className="h-full w-full object-cover"
        />
        {stamp && <span className="absolute left-3 top-3 rounded-full bg-[var(--bg)]/85 px-3 py-1 text-xs font-medium text-[var(--fg)] backdrop-blur">{stamp}</span>}
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[var(--fg-soft)]">
          {active + 1} / {total} · {title}
        </span>
        {total > 1 && (
          <span className="flex max-w-full gap-1.5 overflow-x-auto" role="group" aria-label={groupLabel}>
            {images.map((src, index) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`${groupLabel} ${index + 1}`}
                aria-pressed={active === index}
                className={cn(
                  'h-11 w-14 shrink-0 overflow-hidden rounded-md border transition-[opacity,border-color] sm:w-16',
                  active === index ? 'border-[var(--accent)]' : 'border-[var(--rule)] opacity-55 hover:opacity-100'
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, images ship pre-optimised */}
                <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </button>
            ))}
          </span>
        )}
      </figcaption>
    </figure>
  )
}
