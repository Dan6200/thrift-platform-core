'use client'
import { useRouter } from 'next/navigation'
import { useLayoutEffect } from 'react'
import Image from 'next/image'

export default function NotFound() {
  const router = useRouter()
  useLayoutEffect(() => {
    let t: any
    t = setTimeout(() => {
      router.back()
    }, 5000)
    return () => t
  }, [router])
  return (
    <main className="storefront-shell flex max-w-2xl flex-col items-center gap-6 py-10 sm:py-16">
      <h1 className="storefront-heading text-center">
        404: Uh oh page not found
      </h1>
      <section className="">
        <Image
          src="/404-art.png"
          alt="404 page illustration"
          width={500}
          height={500}
        />
      </section>
    </main>
  )
}
