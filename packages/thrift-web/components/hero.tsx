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
    title: 'Find something\nworth keeping.',
    description:
      'Discover fashion, tech and everyday goods from independent sellers.',
    image: wardrobe,
    imagePosition: 'object-[center_65%]',
    href: '/products',
    cta: 'Shop all products',
  },
  {
    title: 'Upgrade your\neveryday tech.',
    description:
      'Explore laptops, headphones, and accessories for work, play, and everything in between.',
    image: workspace,
    imagePosition: 'object-center',
    href: '/categories/electronics',
    cta: 'Explore electronics',
  },
  {
    title: 'Make it\nyour style.',
    description:
      'Browse women’s clothing and accessories from independent sellers.',
    image: fashion,
    imagePosition: 'object-[center_75%]',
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
      className="grid overflow-hidden rounded-2xl bg-[var(--feature-surface)] md:grid-cols-[1.12fr_1fr]"
    >
      <div className="col-start-1 row-start-2 flex min-w-0 flex-col px-6 pb-4 pt-7 sm:px-9 sm:pb-6 md:col-start-2 md:row-start-1 md:py-8 lg:px-12 xl:px-16">
        <div className="grid flex-1">
          {slides.map(({ title, description, href, cta }, index) => {
            const isActive = index === active
            const Heading = isActive ? 'h1' : 'div'
            return (
              <div
                key={href}
                inert={!isActive}
                data-active-copy={isActive || undefined}
                className="hero-copy col-start-1 row-start-1 flex flex-col items-start justify-center"
              >
                <Heading className="max-w-[14ch] text-balance font-serif text-[clamp(2.45rem,5.4vw,5.1rem)] leading-[0.98] tracking-[-0.055em]">
                  {title}
                </Heading>
                <p className="mt-4 max-w-[35ch] text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
                  {description}
                </p>
                <Link
                  href={href}
                  className="mt-5 inline-flex min-h-12 items-center gap-4 rounded-lg bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90 sm:mt-7"
                >
                  {cta} <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </div>
            )
          })}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-1">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => move(-1)}
            className="grid size-11 place-items-center rounded-full hover:bg-background/70"
          >
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => move(1)}
            className="grid size-11 place-items-center rounded-full hover:bg-background/70"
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
                className="group grid h-11 w-7 place-items-center rounded-full hover:bg-background/70 sm:size-11"
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full border border-primary group-aria-[current=true]:w-4 group-aria-[current=true]:bg-primary"
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => setAutoplayOverride(!playing)}
            className="grid size-11 place-items-center rounded-full hover:bg-background/70"
          >
            <PlaybackIcon size={17} aria-hidden="true" />
          </button>
          <span
            className="sr-only"
            aria-live={rotating ? 'off' : 'polite'}
          >{`Slide ${active + 1} of ${slides.length}. ${slide.title.replace('\n', ' ')}`}</span>
        </div>
      </div>
      <div className="relative col-start-1 row-start-1 h-[clamp(12rem,56vw,24rem)] overflow-hidden md:h-auto md:min-h-[28rem] lg:min-h-[30rem]">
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
              sizes="(min-width: 1440px) 710px, (min-width: 768px) 53vw, 100vw"
              className={`object-cover ${imagePosition}`}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
