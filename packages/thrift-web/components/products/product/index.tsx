'use client'
import { MoveLeft } from 'lucide-react'
import { useState } from 'react'
import { Card, CardContent } from '../../ui/card'
import { GoBackLink } from '../go-back-link'
import { ProductImage } from '../image'
import {
  ImgData,
  Product as ProductType,
  ProductVariant,
} from '@/types/products'
import { ProductReviews } from './utils/product-reviews'
import { Separator } from '@/components/ui/separator'
import { Description } from './utils/description'
import { ProductDetails } from './utils/ProductDetails'

export function Product({ product }: { product: ProductType }) {
  const media = product.media ?? []

  // Initialize from the product itself so the first (server) render shows the
  // real variant, price and image instead of a ₦0.00 / placeholder flash.
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants?.[0] ?? null,
  )

  const imageVariants = media.reduce(
    (acc, img) => {
      acc[img.variant_id.toString()] = img
      return acc
    },
    {} as Record<string, ImgData>,
  )

  const handleOptionSelect = (optionName: string, value: string) => {
    if (!selectedVariant || !product.variants) return

    const currentOptions = Object.fromEntries(
      selectedVariant.options.map((opt) => [opt.option_name, opt.value]),
    )
    const nextOptions = { ...currentOptions, [optionName]: value }

    const nextVariant = product.variants.find((variant) =>
      variant.options.every(
        (opt) => nextOptions[opt.option_name] === opt.value,
      ),
    )

    if (nextVariant) {
      setSelectedVariant(nextVariant)
    }
  }

  const displayImg: ImgData | undefined = selectedVariant
    ? (imageVariants[selectedVariant.variant_id] ?? media[0])
    : media[0]

  return (
    <div className="storefront-shell py-6 sm:py-10">
      <GoBackLink className="h-fit w-fit cursor-pointer text-base md:text-lg text-primary mb-5 inline-flex min-h-11 items-center hover:underline">
        <MoveLeft className="inline mr-4" />
        Go back
      </GoBackLink>

      {/* Main Product Card */}
      <Card className="grid items-stretch gap-0 rounded-2xl border-0 bg-card shadow-none md:grid-cols-[1.15fr_1fr]">
        {/* Left Side: Image */}
        <CardContent className="min-w-0 overflow-hidden rounded-t-2xl bg-muted p-0 md:rounded-l-2xl md:rounded-tr-none">
          <ProductImage
            imgData={displayImg}
            className="aspect-square w-full xl:max-h-[38rem]"
            width={640}
            height={640}
            fit="contain"
            alt={product.title}
          />
        </CardContent>

        {/* Right Side: Details */}
        <CardContent className="min-w-0 self-center p-6 sm:p-8 lg:p-12">
          <ProductDetails
            product={product}
            selectedVariant={selectedVariant}
            onOptionSelect={handleOptionSelect}
          />
        </CardContent>
      </Card>

      <div className="mx-auto max-w-3xl">
        <Description description={product.description ?? []} />

        <Separator />

        <ProductReviews
          product_id={product.product_id}
          average_rating={product.average_rating}
          review_count={product.review_count}
        />
      </div>
    </div>
  )
}
