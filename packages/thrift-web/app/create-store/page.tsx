'use client'

import { useAtomValue } from 'jotai'
import { userAtom } from '@/atoms'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { StoreForm } from '@/components/form/store'
import { createVendorAccount } from '@/lib/actions/profile' // Import the server action
import { Profile } from '@/types/profile'

export default function CreateStore() {
  const userAccount = useAtomValue(userAtom)
  const router = useRouter()

  useEffect(() => {
    if (userAccount !== null) return
    const timeout = setTimeout(() => {
      router.replace('/auth/login?redirect=/create-store')
    }, 2000)
    return () => clearTimeout(timeout)
  }, [userAccount, router])

  if (userAccount === null) {
    return null // Don't render anything while redirecting
  }

  // If user is logged in and is a vendor, show the store form
  if ((userAccount as Profile).is_vendor) {
    return (
      <div className="storefront-shell flex flex-col items-center py-8">
        <h1 className="storefront-heading mb-6">Create New Store</h1>
        <StoreForm />
      </div>
    )
  }

  // If user is logged in but NOT a vendor, show the "become a vendor" prompt
  return (
    <div className="storefront-shell py-8 sm:py-12">
      <Card className="mx-auto w-full max-w-4xl rounded-2xl">
        <CardHeader className="storefront-heading">
          Start Selling On Thrift!
        </CardHeader>
        <CardContent className="grid items-center gap-5 sm:grid-cols-2">
          <Image
            className="aspect-[3/2] w-full rounded-lg object-cover"
            src="/pexels-shop.jpg"
            alt="shop image"
            width={500}
            height={500}
          />
          <p>
            Create a store to list products, manage orders and track your sales.
          </p>
        </CardContent>
        <CardFooter className="flex flex-wrap justify-end gap-3">
          <Button className="" onClick={() => createVendorAccount()}>
            Create a vendor account
          </Button>
          <Button onClick={() => router.back()}>Go Back</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
