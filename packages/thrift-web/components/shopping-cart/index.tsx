'use client'
import Link from 'next/link'
import { ProductImage } from '../products/image'
import { Button } from '../ui/button'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { CartItem } from '@/lib/api/cart'
import { formatNaira } from '@/lib/money'

export function ShoppingCart({
  items,
  total,
  onIncrease,
  onDecrease,
  onRemove,
  busy = false,
}: {
  busy?: boolean
  items: CartItem[]
  total: number
  onIncrease: (item: CartItem) => void
  onDecrease: (item: CartItem) => void
  onRemove: (item: CartItem) => void
}) {
  if (!items.length) {
    return (
      <section className="grid justify-items-center gap-4 rounded-2xl border border-border bg-card px-5 py-14 text-center">
        <ShoppingBag size={34} className="text-primary" aria-hidden="true" />
        <h2 className="storefront-heading">Your bag is empty</h2>
        <Button asChild className="min-h-11">
          <Link href="/products">Browse products</Link>
        </Button>
      </section>
    )
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.item_id}>
            <article
              aria-label={item.product_title}
              className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-3 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-4 sm:p-4"
            >
              <ProductImage
                className="aspect-square w-full rounded-lg bg-muted"
                src={item.image_url}
                alt=""
                width={128}
                height={128}
              />
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <div className="min-w-0">
                    <p className="font-bold break-words">
                      {item.product_title}
                    </p>
                    {item.sku && (
                      <p className="break-all text-xs text-muted-foreground">
                        {item.sku}
                      </p>
                    )}
                  </div>
                  <p className="font-bold text-primary">
                    {formatNaira(item.price * item.quantity)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center rounded-xl border border-border">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-11"
                      aria-label="Decrease quantity"
                      disabled={busy || item.quantity <= 1}
                      onClick={() => onDecrease(item)}
                    >
                      <Minus aria-hidden="true" />
                    </Button>
                    <span
                      className="min-w-6 text-center"
                      role="status"
                      aria-label="Quantity"
                    >
                      {item.quantity}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-11"
                      aria-label="Increase quantity"
                      disabled={
                        busy ||
                        (item.quantity_available != null &&
                          item.quantity >= item.quantity_available)
                      }
                      onClick={() => onIncrease(item)}
                    >
                      <Plus aria-hidden="true" />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-11 text-destructive"
                    aria-label="Remove item"
                    disabled={busy}
                    onClick={() => onRemove(item)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <section
        aria-labelledby="bag-summary"
        className="space-y-5 rounded-xl border border-border bg-card p-5"
      >
        <h2 id="bag-summary" className="font-serif text-xl">
          Order summary
        </h2>
        <div className="flex justify-between gap-3 border-t border-border pt-4 font-bold">
          <span>Total</span>
          <span>{formatNaira(total)}</span>
        </div>
        <Button asChild className="min-h-12 w-full">
          <Link href="/checkout">Checkout</Link>
        </Button>
      </section>
    </div>
  )
}
