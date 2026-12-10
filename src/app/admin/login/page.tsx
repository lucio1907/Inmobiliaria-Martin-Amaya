'use client'

import { useState } from 'react'
import { auth } from '@/lib/firebase'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { Lock, Mail, ArrowRight } from 'lucide-react'
import Logo from '@/components/Logo'
import { motion } from 'framer-motion'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await signInWithEmailAndPassword(auth, email, password)
      router.push('/admin')
    } catch (err: any) {
      setError('Credenciales inválidas. Por favor intente de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-canvas">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="flex justify-center mb-10">
            <Logo variant="stacked" animated />
          </div>
          <h1 className="heading-display text-4xl">Área Privada</h1>
          <p className="eyebrow mt-3">Acceso a Gestión Inmobiliaria</p>
        </div>

        <div className="card p-8 md:p-10">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="field-label">Email Profesional</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint group-focus-within:text-accent transition-colors" size={18} strokeWidth={1.5} />
                <input
                  type="email"
                  required
                  placeholder="usuario@tuinmobiliaria.com"
                  className="field-input pl-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="field-label">Contraseña</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint group-focus-within:text-accent transition-colors" size={18} strokeWidth={1.5} />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="field-input pl-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="text-danger text-sm text-center bg-danger-soft py-3 px-4 rounded-lg"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full group"
            >
              <span>{loading ? 'Verificando...' : 'Acceder al Panel'}</span>
              {!loading && <ArrowRight size={18} strokeWidth={1.5} className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />}
            </button>
          </form>
        </div>

        <div className="mt-10 text-center eyebrow flex items-center justify-center gap-4">
          <div className="h-px w-8 bg-line" />
          <span>Seguridad Encriptada</span>
          <div className="h-px w-8 bg-line" />
        </div>
      </motion.div>
    </div>
  )
}
