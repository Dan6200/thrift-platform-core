import { Suspense } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  Cable,
  Laptop,
  Shirt,
  Smartphone,
  ShoppingBag,
} from 'lucide-react'
import { Hero } from '@/components/hero'
import { components } from '@/components/nav/utils/nav-components'
import { ProductsHome } from '@/components/products/home-page'
import { ProductsTilesSkeleton } from '@/components/products/tiles-skeleton'

export const dynamic = 'force-dynamic'

const categoryIcons = [Laptop, Cable, Smartphone, Shirt, ShoppingBag]

export default function Home() {
  return (
    <main
      id="main-content"
      className="storefront-shell space-y-10 pb-16 pt-4 sm:space-y-14 sm:pt-7"
    >
      <Hero />
      <section aria-labelledby="category-heading">
        <h2 id="category-heading" className="storefront-heading mb-4">
          Shop by category
        </h2>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {components.map(({ title, href }, index) => {
            const Icon = categoryIcons[index]
            return (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex h-full min-h-16 items-center gap-2.5 rounded-xl border border-border/70 bg-card px-2.5 py-2 text-sm font-medium hover:border-border hover:bg-accent/40 hover:text-primary sm:gap-3 sm:px-3"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="flex-1">{title}</span>
                  <ArrowUpRight
                    className="hidden shrink-0 sm:block"
                    size={16}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
      <section aria-labelledby="arrivals-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="arrivals-heading" className="storefront-heading">
            New arrivals
          </h2>
          <Link
            href="/products"
            className="inline-flex min-h-11 items-center gap-2 font-bold text-primary hover:underline"
          >
            View all products <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <Suspense fallback={<ProductsTilesSkeleton />}>
          <ProductsHome />
        </Suspense>
      </section>
    </main>
  )
}
