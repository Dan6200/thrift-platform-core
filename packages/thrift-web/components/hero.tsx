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
    imagePosition: 'object-[center_75%]',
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
      className="storefront-hero relative isolate grid overflow-hidden rounded-3xl bg-[#142820] text-[#fffaef] md:min-h-[31rem] lg:min-h-[34rem]"
    >
      <div className="relative z-10 col-start-1 row-start-2 flex min-w-0 flex-col px-5 pb-4 pt-6 sm:px-9 sm:pb-6 md:row-start-1 md:w-[56%] md:py-8 lg:px-14 lg:py-10">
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
                  <Heading className="whitespace-pre-line font-serif text-[clamp(2.25rem,6vw,5.55rem)] leading-[0.99] tracking-[-0.045em]">
                    {title}
                  </Heading>
                  <p className="mt-4 max-w-[32ch] text-sm leading-relaxed text-[#ecede3] sm:text-lg">
                    {description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 sm:mt-7">
                    <Link
                      href={href}
                      className={`inline-flex min-h-12 items-center gap-3 rounded-full px-5 font-bold ${actionClass}`}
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
            className="grid size-11 place-items-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => move(1)}
            className="grid size-11 place-items-center rounded-full hover:bg-white/10"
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
            className="grid size-11 place-items-center rounded-full hover:bg-white/10"
          >
            <PlaybackIcon size={17} aria-hidden="true" />
          </button>
          <span
            className="sr-only"
            aria-live={rotating ? 'off' : 'polite'}
          >{`Slide ${active + 1} of ${slides.length}. ${slide.title.replace('\n', ' ')}`}</span>
        </div>
      </div>
      <div className="relative col-start-1 row-start-1 h-[clamp(10rem,49vw,20rem)] overflow-hidden md:absolute md:inset-y-0 md:left-[22%] md:right-0 md:h-auto">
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
              sizes="(min-width: 1440px) 1050px, (min-width: 768px) 77vw, 100vw"
              className={`object-cover ${imagePosition}`}
            />
          </div>
        ))}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#142820]/45 via-transparent to-transparent md:bg-[linear-gradient(90deg,#142820_0%,#142820_11%,rgb(20_40_32_/_0.88)_29%,rgb(20_40_32_/_0.31)_56%,transparent_85%)]"
        />
      </div>
    </section>
  )
}
