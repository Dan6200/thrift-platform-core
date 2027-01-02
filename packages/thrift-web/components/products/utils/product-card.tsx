import Link from 'next/link'
import { Star } from 'lucide-react'
import { ProductImage } from '../image'
import { formatNaira } from '@/lib/money'
import { Product } from '@/types/products'

function minVariantPrice(product: Product): number | null {
  const prices = (product.variants ?? [])
    .map((v) => v.effective_price ?? v.base_price)
    .filter((p): p is number => typeof p === 'number' && Number.isFinite(p))
  return prices.length ? Math.min(...prices) : null
}

export default function ProductCard({ product }: { product: Product }) {
  const image =
    product.media?.find((img) => img.is_display_image) ?? product.media?.[0]
  const price = minVariantPrice(product)

  return (
    <Link
      href={`/products/${product.product_id}`}
      className="group flex h-full flex-col gap-3 rounded-xl"
    >
      <div className="aspect-[5/4] overflow-hidden rounded-xl bg-muted">
        <ProductImage
          imgData={image}
          alt=""
          className="size-full motion-safe:transition-transform motion-safe:group-hover:scale-105"
          width={400}
          height={400}
        />
      </div>
      <div className="flex flex-1 flex-col items-start gap-1 px-1">
        {product.category_name && (
          <p className="text-xs text-muted-foreground">
            {product.category_name}
          </p>
        )}
        <h3 className="break-words font-bold leading-snug group-hover:underline">
          {product.title}
        </h3>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
          {price != null && (
            <p className="font-bold tabular-nums">{formatNaira(price)}</p>
          )}
          {Boolean(product.review_count) && product.average_rating != null && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Star size={13} aria-hidden="true" />{' '}
              <span className="sr-only">Rating</span>
              {product.average_rating} ({product.review_count})
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
