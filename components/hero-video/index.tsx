'use client'

import { Image } from '@/components/image'
import { useVideoAutoplay } from '@/hooks/useVideoAutoplay'
import { cn } from '@/lib/utils'
import { mediaQueries } from '@/styles/config.mjs'
import React, { useEffect, useRef } from 'react'

type HeroVideoProps = {
  desktopVideoId?: string
  tabletVideoId?: string
  mobileVideoId?: string
  desktopPoster: string
  tabletPoster?: string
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
  tabletVideoId,
  mobileVideoId,
  desktopPoster,
  tabletPoster,
  mobilePoster,
}) => {
  const desktopSrc = desktopVideoId ? muxMp4(desktopVideoId) : undefined
  const tabletSrc = tabletVideoId ? muxMp4(tabletVideoId) : undefined
  const mobileSrc = mobileVideoId ? muxMp4(mobileVideoId) : undefined

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const { hasPlayed, reload } = useVideoAutoplay({
    videoRef,
    dependencies: [desktopVideoId, tabletVideoId, mobileVideoId],
  })

  // A <video> checks its <source media> queries once, when it loads, and never
  // again. Re-run the selection when the screen changes shape (an iPad
  // rotating, a desktop window resized past a query) so the cut always
  // matches the screen.
  //
  // Also check once on mount: iPad Safari sometimes picks the source before a
  // freshly opened tab (or in-app browser) has its final size, and then keeps
  // the wrong cut for good. When the first pick was right this does nothing.
  useEffect(() => {
    if (!desktopSrc || !mobileSrc) return
    const video = videoRef.current
    if (!video) return

    const landscape = window.matchMedia(mediaQueries.heroLandscape)
    const tablet = window.matchMedia(mediaQueries.heroTablet)
    let timeout: ReturnType<typeof setTimeout> | undefined

    // Mirrors the <source> order below: first match wins.
    const expectedSrc = () => {
      if (landscape.matches) return desktopSrc
      if (tabletSrc && tablet.matches) return tabletSrc
      return mobileSrc
    }

    const swapIfNeeded = () => {
      // Nothing to compare until the browser has chosen a source.
      if (!video.currentSrc || video.currentSrc === expectedSrc()) return
      reload()
    }

    const handleChange = () => {
      clearTimeout(timeout)
      timeout = setTimeout(swapIfNeeded, SOURCE_SWAP_DELAY_MS)
    }

    landscape.addEventListener('change', handleChange)
    tablet.addEventListener('change', handleChange)

    // Mount-time check, run only once the first source has data: calling
    // load() while Safari's initial fetch is in flight can stall playback.
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) swapIfNeeded()
    else video.addEventListener('loadeddata', swapIfNeeded, { once: true })

    return () => {
      clearTimeout(timeout)
      landscape.removeEventListener('change', handleChange)
      tablet.removeEventListener('change', handleChange)
      video.removeEventListener('loadeddata', swapIfNeeded)
    }
  }, [desktopSrc, tabletSrc, mobileSrc, reload])

  // The tablet poster shows only when there's a tablet cut to go with it;
  // otherwise tablets keep the mobile poster, matching the mobile video.
  const showTabletPoster = Boolean(tabletSrc && tabletPoster)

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
            screens, the 3:4 cut for upright tablets, then the 9:16 cut as the
            fallback for everything else. */}
        {desktopSrc && (
          <source
            src={desktopSrc}
            media={mobileSrc ? mediaQueries.heroLandscape : undefined}
            type='video/mp4'
          />
        )}
        {tabletSrc && mobileSrc && (
          <source
            src={tabletSrc}
            media={mediaQueries.heroTablet}
            type='video/mp4'
          />
        )}
        {mobileSrc && <source src={mobileSrc} type='video/mp4' />}
      </video>
      <Image
        className={cn(
          'absolute inset-0 z-20 h-full w-full object-cover object-bottom',
          'block hero-landscape:hidden',
          showTabletPoster && 'hero-tablet:hidden'
        )}
        src={mobilePoster}
        alt='Hero Video Poster'
        fill
        desktopSize='100vw'
        mobileSize='100vw'
        priority
        quality={100}
      />
      {showTabletPoster && tabletPoster && (
        // No `priority`: it would preload this poster on every device. Lazy
        // loading skips it while hidden, so only tablets download it.
        <Image
          className={cn(
            'absolute inset-0 z-20 h-full w-full object-cover object-bottom',
            'hidden hero-tablet:block'
          )}
          src={tabletPoster}
          alt='Hero Video Poster'
          fill
          desktopSize='100vw'
          mobileSize='100vw'
          quality={100}
        />
      )}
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
