import { CartContent } from '@/components/shopping-cart/content'

export default function ShoppingCartPage() {
  return (
    <main className="storefront-shell max-w-6xl py-8 sm:py-12">
      <h1 className="storefront-heading mb-6">Shopping bag</h1>
      <CartContent />
    </main>
  )
}
