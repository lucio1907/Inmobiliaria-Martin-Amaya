'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { auth } from '@/lib/firebase'
import { signOut } from 'firebase/auth'
import { LayoutDashboard, PlusCircle, Settings, LogOut, Home, X } from 'lucide-react'
import Logo from '@/components/Logo'
import { motion } from 'framer-motion'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await signOut(auth)
    router.push('/admin/login')
  }

  const links = [
    { href: '/admin', label: 'Panel', icon: LayoutDashboard },
    { href: '/admin/nueva', label: 'Nueva Propiedad', icon: PlusCircle },
    { href: '/admin/configuraciones', label: 'Configuraciones', icon: Settings },
  ]

  return (
    <aside className="w-[280px] bg-surface text-ink h-[100dvh] border-r border-line flex flex-col relative z-20 shrink-0">
      <div className="px-6 py-6 md:px-7 md:py-7 border-b border-line flex items-center justify-between">
        <div className="scale-90 origin-left">
          <Logo />
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-2 text-ink-soft hover:text-ink hover:bg-muted rounded-lg transition-colors">
            <X size={18} strokeWidth={1.5} />
          </button>
        )}
      </div>
      <nav className="px-4 py-6 flex-grow flex flex-col gap-1 overflow-y-auto">
        <h3 className="eyebrow px-3 mb-3">Menú</h3>
        {links.map((link) => {
          const active = pathname === link.href || (link.href !== '/admin' && pathname?.startsWith(link.href))
          const Icon = link.icon
          return (
            <Link key={link.href} href={link.href} onClick={onClose} className="relative group">
              {active && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-muted rounded-lg"
                  initial={false}
                  transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                >
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-0.5 rounded-full bg-accent" />
                </motion.div>
              )}
              <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-300 ${active ? 'text-ink font-medium' : 'text-ink-soft hover:text-ink hover:bg-muted'
                }`}>
                <Icon size={18} strokeWidth={1.5} className={active ? 'text-accent' : 'text-ink-faint group-hover:text-ink transition-colors duration-300'} />
                {link.label}
              </div>
            </Link>
          )
        })}
      </nav>
      <div className="px-4 py-5 border-t border-line flex flex-col gap-1">
        <Link href="/" onClick={onClose} className="flex items-center gap-3 px-3 py-2.5 text-sm text-ink-soft hover:text-ink hover:bg-muted rounded-lg transition-colors duration-300 group">
          <Home size={18} strokeWidth={1.5} className="text-ink-faint group-hover:text-ink transition-colors duration-300" />
          Ir a la Web
        </Link>
        <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 w-full text-sm text-ink-soft hover:text-danger hover:bg-danger-soft rounded-lg transition-colors duration-300 group">
          <LogOut size={18} strokeWidth={1.5} className="text-ink-faint group-hover:text-danger transition-colors duration-300" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  )
}
