import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import fashion from '@/public/pexels-kowalievska-1040173.jpg'

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="grid overflow-hidden rounded-2xl border border-[#214037] bg-[#17342c] text-[#fffaef] dark:border-[#455a4e] dark:bg-[#1b3028] md:grid-cols-[1.05fr_1fr]"
    >
      <div className="flex flex-col items-start justify-center px-6 py-8 sm:p-12 lg:p-16">
        <h1
          id="hero-heading"
          className="font-serif text-[clamp(2.75rem,6.4vw,6rem)] leading-[1.02] tracking-[-0.055em]"
        >
          Find your
          <br />
          next favorite.
        </h1>
        <p className="mt-4 max-w-sm sm:mt-6 text-base leading-relaxed text-[#ecede3] sm:text-lg">
          Shop fashion, electronics, and everyday essentials from independent
          sellers.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 sm:mt-8">
          <Link
            href="/products"
            className="focus-visible:outline-[#ffd5a9] inline-flex min-h-12 items-center gap-3 rounded-md bg-[#f2e1bb] px-5 font-bold text-[#27271f] hover:bg-[#fff1d2]"
          >
            Shop all products <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link
            href="/create-store"
            className="focus-visible:outline-[#ffd5a9] inline-flex min-h-11 items-center text-sm text-[#f9ebd5] underline decoration-[#c7b695] underline-offset-4 hover:text-white"
          >
            Start selling
          </Link>
        </div>
      </div>
      <div className="relative min-h-44 sm:min-h-72 md:min-h-full">
        <Image
          src={fashion}
          alt=""
          fill
          priority
          sizes="(min-width: 1440px) 680px, (min-width: 768px) 48vw, 100vw"
          className="object-cover object-[center_49%]"
        />
      </div>
    </section>
  )
}
