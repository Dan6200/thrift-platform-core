'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react'
import fashion from '@/public/pexels-kowalievska-1040173.jpg'
import workspace from '@/public/hero/workspace.webp'
import wardrobe from '@/public/hero/wardrobe.webp'

const slides = [
  {
    title: 'Find your\nnext favorite.',
    description:
      'Shop fashion, electronics, and everyday essentials from independent sellers.',
    image: fashion,
    imagePosition: 'object-[center_49%]',
    tone: 'bg-[#1b352c]',
    actionClass: 'bg-[#f2e1bb] text-[#27271f] hover:bg-[#fff1d2]',
    href: '/products',
    cta: 'Shop all products',
    sellerLink: true,
  },
  {
    title: 'Upgrade your\neveryday tech.',
    description:
      'Explore laptops, headphones, and accessories for work, play, and everything in between.',
    image: workspace,
    imagePosition: 'object-center',
    tone: 'bg-[#233438]',
    actionClass: 'bg-[#d5e8e4] text-[#203635] hover:bg-[#e7f4f1]',
    href: '/categories/electronics',
    cta: 'Explore electronics',
  },
  {
    title: 'Make it\nyour style.',
    description:
      'Browse women’s clothing and accessories from independent sellers.',
    image: wardrobe,
    imagePosition: 'object-[center_63%]',
    tone: 'bg-[#3e3029]',
    actionClass: 'bg-[#f2dbca] text-[#3b2a22] hover:bg-[#fff0e5]',
    href: '/subcategories/womens-fashion',
    cta: 'Shop women’s fashion',
  },
]

export function Hero() {
  const [active, setActive] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [autoplayOverride, setAutoplayOverride] = useState<boolean | null>(null)
  const [hovered, setHovered] = useState(false)
  const slide = slides[active]
  const playing = autoplayOverride ?? !reducedMotion
  const rotating = playing && !hovered
  const PlaybackIcon = playing ? Pause : Play

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(motion.matches)
    const update = () => {
      setReducedMotion(motion.matches)
      if (motion.matches) setAutoplayOverride(null)
    }
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(() => {
      if (!document.hidden)
        setActive((current) => (current + 1) % slides.length)
    }, 7000)
    return () => window.clearInterval(timer)
  }, [rotating])

  const selectSlide = (index: number) => {
    setAutoplayOverride(false)
    setActive(index)
  }

  const move = (direction: number) =>
    selectSlide((active + direction + slides.length) % slides.length)

  return (
    <section
      aria-label="Featured collections"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible')) setAutoplayOverride(false)
      }}
      className={`storefront-hero grid overflow-hidden rounded-2xl border border-white/15 text-[#fffaef] motion-safe:transition-colors motion-safe:duration-[420ms] md:grid-cols-[1.05fr_1fr] ${slide.tone}`}
    >
      <div className="flex min-w-0 flex-col px-6 py-6 sm:px-10 sm:py-9 lg:px-14 lg:py-10">
        <div className="grid flex-1">
          {slides.map(
            (
              { title, description, href, cta, actionClass, sellerLink },
              index,
            ) => {
              const isActive = index === active
              const Heading = isActive ? 'h1' : 'div'
              return (
                <div
                  key={href}
                  inert={!isActive}
                  data-active-copy={isActive || undefined}
                  className="hero-copy col-start-1 row-start-1 flex flex-col items-start justify-center"
                >
                  <Heading className="whitespace-pre-line font-serif text-[clamp(2.4rem,5.7vw,5.5rem)] leading-[1.04] tracking-[-0.055em]">
                    {title}
                  </Heading>
                  <p className="mt-4 max-w-sm text-base leading-relaxed text-[#ecede3] sm:text-lg">
                    {description}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 sm:mt-7">
                    <Link
                      href={href}
                      className={`inline-flex min-h-12 items-center gap-3 rounded-md px-5 font-bold ${actionClass}`}
                    >
                      {cta} <ArrowUpRight size={18} aria-hidden="true" />
                    </Link>
                    {sellerLink && (
                      <Link
                        href="/create-store"
                        className="inline-flex min-h-11 items-center text-sm text-[#f9ebd5] underline decoration-[#c7b695] underline-offset-4 hover:text-white"
                      >
                        Start selling
                      </Link>
                    )}
                  </div>
                </div>
              )
            },
          )}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-1">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => move(-1)}
            className="grid size-11 place-items-center rounded-full border border-white/35 hover:bg-white/10"
          >
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => move(1)}
            className="grid size-11 place-items-center rounded-full border border-white/35 hover:bg-white/10"
          >
            <ArrowRight size={19} aria-hidden="true" />
          </button>
          <div
            role="group"
            aria-label="Choose a slide"
            className="mx-1 flex items-center"
          >
            {slides.map(({ title }, index) => (
              <button
                key={title}
                type="button"
                aria-label={`Show slide ${index + 1}: ${title.replace('\n', ' ')}`}
                aria-current={active === index ? 'true' : undefined}
                onClick={() => selectSlide(index)}
                className="group grid h-11 w-7 place-items-center rounded-md"
              >
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full border border-[#f2e1bb]/80 group-hover:bg-[#f2e1bb]/40 group-aria-[current=true]:bg-[#f2e1bb]"
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => setAutoplayOverride(!playing)}
            className="grid size-11 place-items-center rounded-full border border-white/35 hover:bg-white/10"
          >
            <PlaybackIcon size={17} aria-hidden="true" />
          </button>
          <span
            className="sr-only"
            aria-live={rotating ? 'off' : 'polite'}
          >{`Slide ${active + 1} of ${slides.length}. ${slide.title.replace('\n', ' ')}`}</span>
        </div>
      </div>
      <div className="relative aspect-[2/1] md:aspect-auto">
        {slides.map(({ href, image, imagePosition }, index) => (
          <div
            key={href}
            className="hero-photo absolute inset-0"
            data-active-image={index === active || undefined}
          >
            <Image
              src={image}
              alt=""
              fill
              priority={index === 0}
              loading={index === 0 ? undefined : 'eager'}
              fetchPriority={index === 0 ? undefined : 'low'}
              sizes="(min-width: 1440px) 680px, (min-width: 768px) 48vw, 100vw"
              className={`object-cover ${imagePosition}`}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
