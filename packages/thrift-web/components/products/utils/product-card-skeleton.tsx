import { Skeleton } from '@/components/ui/skeleton'

export default function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-border bg-card"
    >
      <Skeleton className="aspect-square w-full rounded-none motion-reduce:animate-none" />
      <div className="space-y-3 p-3 sm:p-4">
        <Skeleton className="h-3 w-1/3 motion-reduce:animate-none" />
        <Skeleton className="h-5 w-4/5 motion-reduce:animate-none" />
        <Skeleton className="h-5 w-1/2 motion-reduce:animate-none" />
      </div>
    </div>
  )
}
