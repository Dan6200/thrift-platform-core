import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import fashion from '@/public/pexels-kowalievska-1040173.jpg'

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="grid overflow-hidden rounded-3xl bg-[#173b34] text-[#fffaef] md:grid-cols-[1.05fr_1fr]"
    >
      <div className="flex flex-col items-start justify-center px-6 py-12 sm:p-12 lg:p-16">
        <p className="mb-5 text-xs font-bold tracking-[0.22em] text-[#ffd5a9] uppercase">
          The Thrift marketplace
        </p>
        <h1
          id="hero-heading"
          className="font-serif text-[clamp(2.75rem,6.8vw,6.4rem)] leading-[0.98] tracking-[-0.065em]"
        >
          Find your
          <br />
          next favorite.
        </h1>
        <p className="mt-6 max-w-sm text-base leading-relaxed text-[#ecede3] sm:text-lg">
          Shop fashion, electronics, and everyday essentials from independent
          sellers.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/products"
            className="focus-visible:outline-[#ffd5a9] inline-flex min-h-12 items-center gap-3 rounded-full bg-[#ffc18e] px-6 font-bold text-[#242419] hover:bg-[#ffd5ae]"
          >
            Shop all products <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link
            href="/create-store"
            className="focus-visible:outline-[#ffd5a9] inline-flex min-h-12 items-center rounded-full border border-[#a6b8a9] px-5 font-bold hover:bg-white/10"
          >
            Start selling
          </Link>
        </div>
      </div>
      <div className="relative min-h-56 sm:min-h-80 md:min-h-full">
        <Image
          src={fashion}
          alt=""
          fill
          priority
          sizes="(min-width: 1440px) 680px, (min-width: 768px) 48vw, 100vw"
          className="object-cover object-[center_40%]"
        />
      </div>
    </section>
  )
}
