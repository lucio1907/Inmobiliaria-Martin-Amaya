'use client'
import { useEffect, useState } from 'react'
import { auth } from '@/lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { useRouter, usePathname } from 'next/navigation'
import Sidebar from '@/components/admin/Sidebar'
import { Menu } from 'lucide-react'
import Logo from '@/components/Logo'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (!u) {
        if (pathname !== '/admin/login') {
          router.push('/admin/login')
        } else {
          setLoading(false)
        }
      } else {
        setLoading(false)
      }
    })
    return () => unsubscribe()
  }, [router, pathname])

  // Gestiona el scroll del body cuando el sidebar se abre en móvil
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    // Cleanup function in case component unmounts
    return () => { document.body.style.overflow = 'unset' }
  }, [sidebarOpen])

  // Close the mobile sidebar when the route changes (state adjusted during render, no effect needed)
  const [lastPathname, setLastPathname] = useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setSidebarOpen(false)
  }

  if (loading) return (
    <div className="min-h-screen bg-canvas flex justify-center items-center w-full">
      <div className="w-10 h-10 border-2 border-line border-t-accent rounded-full animate-spin" />
    </div>
  )

  if (pathname === '/admin/login') {
    return <main className="w-full min-h-screen bg-canvas">{children}</main>
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-canvas text-ink w-full overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-ink/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - responsive positioned */}
      <div className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-500 ease-out-expo ${sidebarOpen ? 'translate-x-0' : 'lg:translate-x-0 -translate-x-full'}`}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="flex-1 min-h-screen w-full relative flex flex-col lg:pl-[280px]">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-line bg-canvas sticky top-0 z-30">
          <div className="scale-75 origin-left">
            <Logo />
          </div>
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-ink-soft hover:text-ink hover:bg-muted rounded-lg transition-colors">
            <Menu size={22} strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-4 sm:p-6 lg:p-10 pb-32 min-h-full">
          {children}
        </div>
      </div>
    </div>
  )
}
