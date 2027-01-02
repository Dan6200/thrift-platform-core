import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Hero } from '@/components/hero'
import { CategoryLinks } from '@/components/products/category-links'
import { ProductsHome } from '@/components/products/home-page'
import { ProductsTilesSkeleton } from '@/components/products/tiles-skeleton'

export const dynamic = 'force-dynamic'

export default function Home() {
  return (
    <main
      id="main-content"
      className="storefront-shell space-y-8 pb-16 pt-4 sm:space-y-10 sm:pt-7"
    >
      <Hero />
      <section aria-labelledby="category-heading">
        <h2 id="category-heading" className="mb-3 text-base font-bold">
          Shop by category
        </h2>
        <CategoryLinks />
      </section>
      <section
        aria-labelledby="arrivals-heading"
        className="border-t pt-6 sm:pt-8"
      >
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
      <section
        aria-labelledby="sell-heading"
        className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-[var(--feature-surface)] p-6 sm:p-8"
      >
        <div>
          <h2 id="sell-heading" className="storefront-heading">
            Start selling on Thrift
          </h2>
          <p className="mt-2 text-muted-foreground">
            Create a store and list your products for shoppers to discover.
          </p>
        </div>
        <Link
          href="/create-store"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-bold text-primary-foreground hover:bg-primary/90"
        >
          Create a store <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </main>
  )
}
