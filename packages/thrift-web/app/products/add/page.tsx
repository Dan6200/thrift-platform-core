import { ProductsForm } from '@/components/form/products'

export default function AddProduct() {
  return (
    <div className="storefront-shell max-w-3xl py-8 sm:py-12">
      <h1 className="storefront-heading mb-6">Add New Product</h1>
      <ProductsForm />
    </div>
  )
}
