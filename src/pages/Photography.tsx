import { AnimatePresence } from 'motion/react'
import { useState } from 'react'
import { GlowField } from '../components/fx/GlowField'
import { LiquidIridescence } from '../components/fx/LiquidIridescence'
import { Floating, FloatingElement } from '../components/hero/Floating'
import { FeaturedShuffle } from '../components/gallery/FeaturedShuffle'
import { Lightbox } from '../components/gallery/Lightbox'
import { Pill } from '../components/ui/Pill'
import { Reveal } from '../components/ui/Reveal'
import { ScrollBadge } from '../components/ui/ScrollBadge'
import { photos } from '../data/photos'
import { site } from '../data/site'

// places in the order they first appear in the gallery, taken from the last
// part of each caption ("Crossing — Marunouchi, Tokyo" → Tokyo), so the list
// keeps up as photos are added. The list names cities; places that aren't
// one (a national park, say) stay in their captions but are left out here.
const notCities = new Set(['Mount Rainier'])
const places = [
  ...new Set(photos.map((p) => p.caption.split(',').pop()!.trim())),
].filter((place) => !notCities.has(place))

export function Photography() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  return (
    <main>
      {/* header — liquid iridescence behind editorial silence */}
      <div className="relative">
        {/* Same drain as the home hero: the canvas overruns the header and
            thins out across the seam, so the water runs into the gallery
            instead of stopping on a rule. The header clips its own overflow,
            so the canvas has to sit outside it. */}
        <LiquidIridescence
          dim={0.8}
          fadeBottom="clamp(420px,52vw,980px)"
          className="bottom-[calc(clamp(280px,34vw,640px)*-1)]"
        />
        {/* full-screen like the home hero, text anchored low, so the scroll
            badge lands in the same bottom-right corner on both pages */}
        <section className="relative flex min-h-svh flex-col overflow-hidden">
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-6 pt-28 pb-24 md:px-10 md:pb-20">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.24em] text-mist uppercase">
              Fujifilm X100VI · 35mm
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-7 text-[clamp(2.6rem,6.5vw,5rem)] leading-[1.02] font-extralight tracking-[-0.02em]">
              Photography
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-md text-lg leading-relaxed font-light text-mist">
              <span className="font-serif text-2xl leading-snug tracking-[0.045em] text-paper italic">
                from the street and the road
              </span>
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            {/* each place carries its dot in front, and the list is pulled
                left under a clipping edge, so when it wraps the dot that would
                open a new line is hidden instead of dangling */}
            <div className="mt-5 overflow-hidden">
              <ul
                aria-label="Places"
                className="-ml-[2em] flex flex-wrap font-mono text-xs leading-relaxed tracking-[0.2em] text-mist uppercase"
              >
                {places.map((place) => (
                  <li
                    key={place}
                    className="whitespace-nowrap before:inline-block before:w-[2em] before:text-center before:content-['·']"
                  >
                    {place}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Pill
                variant="solid"
                href={site.instagram}
                target="_blank"
                rel="noreferrer"
              >
                Instagram <span aria-hidden>↗</span>
              </Pill>
            </div>
          </Reveal>
        </div>
        {/* a random print from the gallery with a Shuffle button, drifting
            with the mouse like the home hero's fragments; desktop only,
            where the right side sits empty */}
        <Floating className="pointer-events-none z-20 hidden lg:block">
          <FloatingElement
            depth={1.4}
            className="top-[14%] left-[56%] w-[clamp(240px,22vw,360px)]"
          >
            <Reveal delay={0.35} immediate>
              <FeaturedShuffle photos={photos} />
            </Reveal>
          </FloatingElement>
        </Floating>
        {/* same rotating scroll badge as the home hero */}
        <Reveal delay={0.4} immediate className="absolute right-8 bottom-8 z-10 hidden [@media(min-height:560px)]:block">
          <ScrollBadge />
        </Reveal>
        </section>
      </div>

      {/* gallery */}
      <section aria-label="Photo gallery" className="relative">
        <GlowField variant="gallery" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-20 md:px-10 md:py-28">
          {/* uniform 2:3 grid — reads left-to-right, top-to-bottom */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {photos.map((photo, i) => (
              <Reveal key={photo.src} delay={(i % 3) * 0.07} immediate={i < 3}>
                <figure>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(i)}
                    aria-label={`Open ${photo.alt}`}
                    className="group block w-full overflow-hidden"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading={i < 3 ? 'eager' : 'lazy'}
                      className="aspect-[2/3] w-full object-cover opacity-90 transition-opacity duration-700 ease-out group-hover:opacity-100"
                    />
                  </button>
                  <figcaption className="flex items-baseline justify-between pt-3 font-mono text-xs tracking-[0.18em] text-ash uppercase">
                    <span>{photo.caption}</span>
                    <span aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            photos={photos}
            index={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onNavigate={setLightboxIndex}
          />
        )}
      </AnimatePresence>
    </main>
  )
}
