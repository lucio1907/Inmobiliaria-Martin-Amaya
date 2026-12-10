'use client'

import { usePathname } from 'next/navigation'
import { MotionConfig } from 'framer-motion'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default function NavigationWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith('/admin')

  return (
    <MotionConfig reducedMotion="user">
      {!isAdminRoute && <Navbar />}

      {!isAdminRoute ? (
        <main className="w-full flex-grow pt-20">{children}</main>
      ) : (
        <div className="w-full flex-grow bg-canvas text-ink">{children}</div>
      )}

      {!isAdminRoute && <Footer />}
    </MotionConfig>
  )
}
