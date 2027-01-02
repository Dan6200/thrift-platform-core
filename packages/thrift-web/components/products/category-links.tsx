import Link from 'next/link'
import { Cable, Laptop, Shirt, ShoppingBag, Smartphone } from 'lucide-react'
import { components } from '@/components/nav/utils/nav-components'

const icons = [Laptop, Cable, Smartphone, Shirt, ShoppingBag]

export function CategoryLinks() {
  return (
    <nav aria-label="Browse categories">
      <ul className="flex flex-wrap gap-2.5">
        {components.map(({ title, href }, index) => {
          const Icon = icons[index]
          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-semibold hover:bg-accent/55 sm:px-4"
              >
                <Icon
                  size={17}
                  aria-hidden="true"
                  className="shrink-0 text-primary"
                />
                {title}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
