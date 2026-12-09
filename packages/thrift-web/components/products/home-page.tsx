import { ProductsTiles } from './tiles'
import getProducts from '@/app/products/get-products'

export async function ProductsHome() {
  try {
    const { products } = await getProducts({ page: 1, limit: 10 })
    return <ProductsTiles productsToDisplay={products} />
  } catch (error) {
    console.error('Failed to fetch new arrivals:', error)
    return (
      <p
        role="status"
        className="rounded-xl border border-border bg-card p-6 text-muted-foreground"
      >
        New arrivals are temporarily unavailable. Try refreshing the page.
      </p>
    )
  }
}
