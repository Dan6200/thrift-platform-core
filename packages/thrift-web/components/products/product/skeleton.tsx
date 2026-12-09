'use client'
import { MoveLeft } from 'lucide-react'
import { Card, CardContent } from '../../ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'

export function ProductSkeleton() {
  return (
    <div className="storefront-shell py-6 sm:py-10">
      {/* Go Back Link Skeleton */}
      <Skeleton className="h-11 w-32 mb-5" />

      {/* Main Product Card Skeleton */}
      <Card className="grid gap-0 overflow-hidden rounded-2xl md:grid-cols-2 motion-safe:animate-pulse">
        {/* Left Side: Image Skeleton */}
        <CardContent className="min-w-0 p-0">
          <Skeleton className="aspect-square w-full max-h-[38rem] rounded-none" />
        </CardContent>

        {/* Right Side: Details Skeleton */}
        <CardContent className="p-5 sm:p-8 lg:p-10 flex flex-col justify-center">
          <Skeleton className="h-10 w-3/4 mb-6" /> {/* Title */}
          <Skeleton className="h-8 w-1/4 mb-4" /> {/* Price */}
          <Skeleton className="h-6 w-1/3 mb-6" /> {/* Items left */}
          <div className="space-y-4 mb-6">
            <Skeleton className="h-10 w-full" /> {/* Variant Selector */}
            <Skeleton className="h-10 w-full" /> {/* Variant Selector */}
          </div>
          <div className="flex items-center gap-4 mb-6">
            <Skeleton className="h-12 w-32" /> {/* Quantity Selector */}
          </div>
          <div className="flex flex-col gap-4">
            <Skeleton className="h-12 w-full" /> {/* Add to Cart Button */}
            <Skeleton className="h-12 w-full" /> {/* Buy Now Button */}
          </div>
        </CardContent>
      </Card>

      <div className="w-full lg:w-2/3 mx-auto mt-16 animate-pulse">
        {/* Description Section Skeleton */}
        <div>
          <Skeleton className="h-10 w-1/3 mb-6" /> {/* About Title */}
          <div className="space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-3/4" />
          </div>
        </div>

        <Separator className="my-16" />

        {/* Reviews Section Skeleton */}
        <div>
          <Skeleton className="h-10 w-1/3 mb-6" /> {/* Reviews Title */}
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
