'use client'

import Link from 'next/link'
import { useAtom } from 'jotai'
import {
  ChevronDown,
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
import { cn } from '@/lib/utils'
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
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-1 text-sm font-semibold hover:bg-accent/65 sm:px-3'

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
    <header className="border-b border-border/70 bg-background">
      <nav
        aria-label="Main navigation"
        className="storefront-nav storefront-shell grid min-h-16 grid-cols-[auto_auto_minmax(2.75rem,1fr)_repeat(3,auto)] items-center md:min-h-[4.625rem] md:gap-x-2 lg:grid-cols-[auto_auto_auto_minmax(2.75rem,1fr)_repeat(3,auto)]"
      >
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-serif text-[1.7rem] font-bold leading-none tracking-[-0.07em] text-foreground sm:text-4xl lg:mr-5"
        >
          thrift<span className="text-primary">.</span>
        </Link>
        <Link href="/products" className={cn(control, 'hidden lg:inline-flex')}>
          Shop
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger className={control} aria-label="Categories">
            <span className="hidden md:inline">Categories</span>
            <ChevronDown
              size={15}
              className="hidden md:block"
              aria-hidden="true"
            />
            <Menu size={18} className="md:hidden" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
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
              className={`${control} w-full max-w-[26rem] justify-self-center sm:justify-start sm:gap-2.5 sm:bg-muted sm:px-4 sm:font-normal sm:text-muted-foreground`}
              aria-label="Search products"
            >
              <SearchIcon size={18} aria-hidden="true" />
              <span className="hidden sm:inline">Search the marketplace</span>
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
          <span className="hidden lg:inline">Bag</span>
          <span
            aria-hidden="true"
            className="min-w-3 text-center text-xs tabular-nums text-primary"
          >
            {total}
          </span>
        </Link>
      </nav>
    </header>
  )
}
