// components/ui/quantity-selector.tsx
'use client'

import { Button } from './button'
import { Minus, Plus } from 'lucide-react'

interface QuantitySelectorProps {
  quantity: number
  onDecrease: () => void
  onIncrease: () => void
  maxQuantity?: number
  minQuantity?: number
}

export function QuantitySelector({
  quantity,
  onDecrease,
  onIncrease,
  maxQuantity,
  minQuantity = 1,
}: QuantitySelectorProps) {
  return (
    <div className="flex h-11 w-36 items-center justify-between rounded-lg border border-border">
      <Button
        type="button"
        aria-label="Decrease quantity"
        onClick={onDecrease}
        variant="ghost"
        className="size-11 shrink-0 p-0"
        disabled={quantity <= minQuantity}
      >
        <Minus className="w-4" />
      </Button>
      <p className="mx-auto px-1 font-semibold tabular-nums">{quantity}</p>
      <Button
        type="button"
        aria-label="Increase quantity"
        onClick={onIncrease}
        variant="ghost"
        className="size-11 shrink-0 p-0"
        disabled={maxQuantity !== undefined && quantity >= maxQuantity}
      >
        <Plus className="w-4" />
      </Button>
    </div>
  )
}
