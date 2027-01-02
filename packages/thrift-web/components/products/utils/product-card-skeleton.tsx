import { Skeleton } from '@/components/ui/skeleton'

export default function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-3 rounded-xl">
      <Skeleton className="aspect-[5/4] w-full rounded-xl motion-reduce:animate-none" />
      <div className="space-y-2 px-1">
        <Skeleton className="h-3 w-1/3 motion-reduce:animate-none" />
        <Skeleton className="h-5 w-4/5 motion-reduce:animate-none" />
        <Skeleton className="h-5 w-1/2 motion-reduce:animate-none" />
      </div>
    </div>
  )
}
