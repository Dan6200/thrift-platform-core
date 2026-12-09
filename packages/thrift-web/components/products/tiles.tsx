'use client'
import ProductCard from './utils/product-card'
import { Product } from '@/types/products'

export const ProductsTiles = ({
  productsToDisplay,
}: {
  productsToDisplay: Product[]
}) =>
  productsToDisplay.length ? (
    <ul className="storefront-grid">
      {productsToDisplay.map((product) => (
        <li key={product.product_id} className="min-w-0">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  ) : (
    <p className="rounded-xl border border-border bg-card p-6 text-muted-foreground">
      No products to show here yet.
    </p>
  )
