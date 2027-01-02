// components/products/product/utils/ProductDetails.tsx
'use client'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { Product as ProductType, ProductVariant } from '@/types/products'
import { Price } from './price'
import { VariantSelector } from './variant-selector'
import { ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { QuantitySelector } from '@/components/ui/quantity-selector'
import { useRouter } from 'next/navigation'
import { useAddToCart } from '@/lib/cart/use-cart'

interface ProductDetailsProps {
  product: ProductType
  selectedVariant: ProductVariant | null
  onOptionSelect: (optionName: string, value: string) => void
}

export function ProductDetails({
  product,
  selectedVariant,
  onOptionSelect,
}: ProductDetailsProps) {
  const addToCart = useAddToCart()
  const { toast } = useToast()
  const router = useRouter()
  const [quantity, setQuantity] = useState(1)

  const handleAdd = (goToCheckout = false) => {
    if (!selectedVariant) return

    addToCart.mutate(
      {
        variant_id: selectedVariant.variant_id,
        quantity,
        preview: {
          product_title: product.title,
          price: Number(
            selectedVariant.effective_price ?? selectedVariant.base_price,
          ),
          store_id: product.store_id,
          sku: selectedVariant.sku,
          quantity_available: selectedVariant.quantity_available,
          image_url:
            (
              product.media?.find(
                (media) =>
                  media.variant_id === selectedVariant.variant_id &&
                  media.is_display_image,
              ) ??
              product.media?.find((media) => media.is_display_image) ??
              product.media?.[0]
            )?.filepath ?? null,
        },
      },
      {
        onSuccess: () => {
          toast({ title: `${quantity} item(s) added to cart.` })
          if (goToCheckout) router.push('/checkout')
        },
        onError: () => {
          toast({ title: 'Could not add to cart. Please try again.' })
        },
      },
    )
  }

  const price =
    selectedVariant?.effective_price ?? selectedVariant?.base_price ?? null
  const available = selectedVariant?.quantity_available ?? 0
  const stock =
    available === 0
      ? 'Out of stock'
      : available <= 5
        ? `Only ${available} available`
        : 'In stock'
  const disabled = !selectedVariant || available === 0 || addToCart.isPending

  return (
    <section aria-label="Purchase options" className="flex w-full flex-col">
      {product.category_name && (
        <p className="mb-2 text-sm text-muted-foreground">
          {product.category_name}
        </p>
      )}
      <h1 className="storefront-heading mb-3 break-words sm:text-4xl">
        {product.title.replace(/\u00A0/, ' ')}
      </h1>
      <Price kobo={price} />
      <p role="status" className="mt-2 mb-6 text-sm text-muted-foreground">
        {stock}
      </p>
      {product.variants && product.variants.length > 0 && (
        <VariantSelector
          variants={product.variants}
          selectedVariant={selectedVariant}
          onOptionSelect={onOptionSelect}
        />
      )}
      <div className="my-5 flex flex-wrap items-center gap-3">
        <p className="text-sm font-semibold">Quantity</p>
        <QuantitySelector
          quantity={quantity}
          onIncrease={() => setQuantity((q) => q + 1)}
          onDecrease={() => setQuantity((q) => q - 1)}
          maxQuantity={selectedVariant?.quantity_available}
        />
      </div>
      <div className="flex w-full flex-col gap-3">
        <Button
          className="text-base h-12 font-bold w-full"
          onClick={() => handleAdd(false)}
          disabled={disabled}
        >
          <ShoppingBag aria-hidden="true" />
          Add To Cart
        </Button>
        <Button
          variant="outline"
          className="text-base h-12 font-bold w-full"
          onClick={() => handleAdd(true)}
          disabled={disabled}
        >
          Buy Now
        </Button>
      </div>
    </section>
  )
}
