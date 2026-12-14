'use client'

import { Image } from '@/components/image'
import { useVideoAutoplay } from '@/hooks/useVideoAutoplay'
import { cn } from '@/lib/utils'
import { mediaQueries } from '@/styles/config.mjs'
import React, { useEffect, useRef } from 'react'

type HeroVideoProps = {
  desktopVideoId?: string
  mobileVideoId?: string
  desktopPoster: string
  mobilePoster: string
}

const muxMp4 = (playbackId: string) =>
  `https://stream.mux.com/${playbackId}/highest.mp4`

// How long the orientation must stay put before the video is swapped, so
// dragging a desktop window back and forth across the query doesn't restart
// the download on every crossing.
const SOURCE_SWAP_DELAY_MS = 250

const HeroVideo: React.FC<HeroVideoProps> = ({
  desktopVideoId,
  mobileVideoId,
  desktopPoster,
  mobilePoster,
}) => {
  const desktopSrc = desktopVideoId ? muxMp4(desktopVideoId) : undefined
  const mobileSrc = mobileVideoId ? muxMp4(mobileVideoId) : undefined

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const { hasPlayed, reload } = useVideoAutoplay({
    videoRef,
    dependencies: [desktopVideoId, mobileVideoId],
  })

  // A <video> checks its <source media> queries once, when it loads, and never
  // again. Re-run the selection when the screen flips between landscape and
  // portrait (an iPad rotating, a desktop window resized past the query) so
  // the cut always matches the screen's shape.
  useEffect(() => {
    if (!desktopSrc || !mobileSrc) return
    const video = videoRef.current
    if (!video) return

    const query = window.matchMedia(mediaQueries.heroLandscape)
    let timeout: ReturnType<typeof setTimeout> | undefined

    const swapIfNeeded = () => {
      const expected = query.matches ? desktopSrc : mobileSrc
      // Empty until the browser has chosen a source; that choice already
      // reflects the current orientation.
      if (!video.currentSrc || video.currentSrc === expected) return
      reload()
    }

    const handleChange = () => {
      clearTimeout(timeout)
      timeout = setTimeout(swapIfNeeded, SOURCE_SWAP_DELAY_MS)
    }

    query.addEventListener('change', handleChange)
    return () => {
      clearTimeout(timeout)
      query.removeEventListener('change', handleChange)
    }
  }, [desktopSrc, mobileSrc, reload])

  return (
    <div className='relative h-screen w-full' aria-hidden='true'>
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload='auto'
        className={cn(
          'relative z-30 h-screen w-full object-cover object-bottom opacity-0',
          'transition-opacity duration-300 ease-in-out',
          hasPlayed && 'opacity-100'
        )}
      >
        {/* The first matching <source> wins: the wide cut for landscape
            screens, then the portrait cut as the fallback for everything
            else. */}
        {desktopSrc && (
          <source
            src={desktopSrc}
            media={mobileSrc ? mediaQueries.heroLandscape : undefined}
            type='video/mp4'
          />
        )}
        {mobileSrc && <source src={mobileSrc} type='video/mp4' />}
      </video>
      <Image
        className={cn(
          'absolute inset-0 z-20 h-full w-full object-cover object-bottom',
          'block hero-landscape:hidden'
        )}
        src={mobilePoster}
        alt='Hero Video Poster'
        fill
        desktopSize='100vw'
        mobileSize='100vw'
        priority
        quality={100}
      />
      <Image
        className={cn(
          'absolute inset-0 z-20 h-full w-full object-cover object-bottom',
          'hidden hero-landscape:block'
        )}
        src={desktopPoster}
        alt='Hero Video Poster'
        fill
        desktopSize='100vw'
        mobileSize='100vw'
        priority
        quality={100}
      />
    </div>
  )
}

export { HeroVideo }
