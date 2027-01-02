import ServerPagination from './ServerPagination'
import { ProductsTiles } from './tiles'
import getProducts from '@/app/products/get-products'
import { Suspense } from 'react'
import { ProductsTilesSkeleton } from './tiles-skeleton'
import { CategoryLinks } from './category-links'

type CatalogQuery = Promise<{ [key: string]: string[] | string | undefined }>

async function ProductResults({
  searchParams,
}: {
  searchParams: CatalogQuery
}) {
  const query = await searchParams
  const page = Number(query.page ?? 1)
  const limit = Number(query.limit ?? 22)

  try {
    const { products, total_count } = await getProducts({ page, limit })
    const totalPages = Math.ceil(total_count / limit)
    return (
      <>
        <ProductsTiles productsToDisplay={products} />
        {totalPages > 1 && (
          <ServerPagination totalPages={totalPages} currentPage={page} />
        )}
      </>
    )
  } catch (error) {
    console.error('Failed to fetch products:', error)
    return (
      <p role="status" className="rounded-xl border bg-card p-6">
        The catalog is temporarily unavailable. Try refreshing the page.
      </p>
    )
  }
}

export function Products({ searchParams }: { searchParams: CatalogQuery }) {
  return (
    <main className="storefront-shell space-y-6 py-8 sm:py-12">
      <div className="space-y-5 border-b pb-6">
        <h1 className="storefront-heading sm:text-5xl">Shop all products</h1>
        <CategoryLinks />
      </div>
      <Suspense fallback={<ProductsTilesSkeleton />}>
        <ProductResults searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
