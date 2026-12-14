'use client'

import Link from 'next/link'
import { useAtom } from 'jotai'
import {
  Menu,
  Moon,
  Sun,
  Search as SearchIcon,
  ShoppingBag,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { userAtom } from '@/atoms'
import { useCart } from '@/lib/cart/use-cart'
import { signOutWrapper } from '@/app/auth'
import Search from '@/components/search'
import { useTheme } from 'next-themes'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { components } from './utils/nav-components'

const control =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-1 text-sm font-bold hover:bg-accent sm:px-3'

export function Nav() {
  const [user, setUser] = useAtom(userAtom)
  const { theme, setTheme } = useTheme()
  const { data: cart } = useCart()
  const total = cart?.total_items ?? 0
  const [searchOpen, setSearchOpen] = useState(false)
  const [showResults, setShowResults] = useState(false)

  function setSearchDialog(open: boolean) {
    setShowResults(false)
    setSearchOpen(open)
  }

  return (
    <header className="border-b border-border bg-card">
      <nav
        aria-label="Main navigation"
        className="storefront-nav storefront-shell flex min-h-16 sm:min-h-20 flex-wrap items-center justify-between gap-y-1 px-2.5 py-2 sm:gap-x-2"
      >
        <Link
          href="/"
          className="mr-auto sm:mr-4 font-serif text-3xl font-bold leading-none tracking-[-0.07em] text-primary"
        >
          thrift.
        </Link>
        <Link href="/products" className={`${control} hidden sm:inline-flex`}>
          Shop
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger className={control} aria-label="Categories">
            <Menu size={18} aria-hidden="true" />
            <span className="hidden md:inline">Categories</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/products" className="min-h-11">
                Shop all products
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {components.map(({ href, title }) => (
              <DropdownMenuItem key={href} asChild>
                <Link href={href} className="min-h-11">
                  {title}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog open={searchOpen} onOpenChange={setSearchDialog}>
          <DialogTrigger asChild>
            <button
              type="button"
              className={`${control} sm:ml-auto sm:w-[clamp(7rem,16vw,17rem)] sm:justify-start sm:rounded-full sm:bg-muted sm:font-normal`}
              aria-label="Search products"
            >
              <SearchIcon size={18} aria-hidden="true" />
              <span className="hidden sm:inline">Search products</span>
            </button>
          </DialogTrigger>
          <DialogContent
            className="top-3 max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-xl translate-y-0 overflow-y-auto overscroll-contain rounded-2xl bg-card p-4 sm:top-[8svh] sm:max-h-[84dvh] sm:p-6 [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:top-1.5 [&>button]:right-2 [&>button>svg]:size-6"
            aria-describedby={undefined}
          >
            <DialogTitle className="pr-12 font-serif text-xl">
              Search products
            </DialogTitle>
            <Search
              className="w-full"
              show={showResults}
              setShow={setShowResults}
              setShowSearchBox={setSearchOpen}
            />
          </DialogContent>
        </Dialog>
        <DropdownMenu>
          <DropdownMenuTrigger className={control} aria-label="Account">
            <UserRound size={18} aria-hidden="true" />
            <span className="hidden md:inline">Account</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {user ? (
              <DropdownMenuItem asChild>
                <Link href="/account/orders" className="min-h-11">
                  My orders
                </Link>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem asChild>
                <Link href="/auth/login" className="min-h-11">
                  Sign in
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
              <Link href="/create-store" className="min-h-11">
                Create a store
              </Link>
            </DropdownMenuItem>
            {user && (
              <DropdownMenuItem
                className="min-h-11"
                onSelect={() => void signOutWrapper(setUser)}
              >
                Sign out
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger className={control} aria-label="Appearance">
            <Sun size={18} className="hidden dark:block" aria-hidden="true" />
            <Moon size={18} className="dark:hidden" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-36">
            <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
              <DropdownMenuRadioItem className="min-h-11" value="light">
                Light
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem className="min-h-11" value="dark">
                Dark
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem className="min-h-11" value="system">
                System
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Link
          href="/shopping-cart"
          aria-label={`Shopping cart, ${total} items`}
          className={control}
        >
          <ShoppingBag size={18} aria-hidden="true" />
          <span className="hidden sm:inline">Bag</span>
          <span
            aria-hidden="true"
            className="min-w-3 text-center text-xs tabular-nums text-muted-foreground"
          >
            {total}
          </span>
        </Link>
      </nav>
    </header>
  )
}
