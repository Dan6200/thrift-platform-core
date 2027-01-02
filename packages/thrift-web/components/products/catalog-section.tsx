import { notFound } from 'next/navigation'
import getProducts from '@/app/products/get-products'
import { ProductsTiles } from './tiles'
import ServerPagination from './ServerPagination'
import { CategoryLinks } from './category-links'
export async function CatalogSection({
  kind,
  slug,
  searchParams,
}: {
  kind: 'category' | 'subcategory'
  slug: string
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const query = await searchParams
  const pageValue = Number(query.page ?? 1),
    limitValue = Number(query.limit ?? 22)
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1
  const limit =
    Number.isSafeInteger(limitValue) && limitValue > 0 && limitValue <= 50
      ? limitValue
      : 22
  const accessories =
    kind === 'subcategory' && slug === 'electronic-accessories'
  const data = await getProducts({
    page,
    limit,
    ...(accessories
      ? { category: 'electronics', subcategory: 'accessories' }
      : { [kind]: slug }),
  })
  if (!data.total_count) notFound()
  const first = data.products[0]
  const title = accessories
    ? 'Electronic Accessories'
    : ((kind === 'category' ? first?.category_name : first?.subcategory_name) ??
      slug)
  return (
    <section className="storefront-shell space-y-6 py-8 sm:py-12">
      <div className="space-y-5 border-b pb-6">
        <h1 className="storefront-heading sm:text-5xl">{title}</h1>
        <CategoryLinks />
      </div>
      <ProductsTiles productsToDisplay={data.products} />
      {data.total_count > limit && (
        <ServerPagination
          totalPages={Math.ceil(data.total_count / limit)}
          currentPage={page}
        />
      )}
    </section>
  )
}
