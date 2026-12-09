import ProductCardSkeleton from './utils/product-card-skeleton'

export const ProductsTilesSkeleton = () => (
  <div className="storefront-grid" role="status">
    <span className="sr-only">Loading products</span>
    {Array.from({ length: 10 }).map((_, index) => (
      <ProductCardSkeleton key={index} />
    ))}
  </div>
)
