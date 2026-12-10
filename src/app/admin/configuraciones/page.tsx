'use client'

import { useState, useEffect } from 'react'
import { getSettings, updateSettings } from '@/app/actions/settings'
import { SiteSettings } from '@/types/settings'
import { Save, Loader2, Globe, MessageCircle, Phone, Mail, Instagram, Facebook, Linkedin, MapPin, Clock, Music } from 'lucide-react'
import { motion } from 'framer-motion'
import SuccessModal from '@/components/admin/SuccessModal'
import { EASE_OUT_EXPO } from '@/components/ScrollReveal'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [activeTab, setActiveTab] = useState<'general' | 'contact' | 'social'>('general')
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    const data = await getSettings()
    setSettings(data)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!settings) return
    setSaving(true)
    try {
      const result = await updateSettings(settings)
      if (result.success) {
        setShowSuccess(true)
      } else {
        alert('Error al guardar configuraciones')
      }
    } catch (error) {
      console.error(error)
      alert('Error inesperado')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="w-full h-[60vh] flex justify-center items-center">
      <div className="w-10 h-10 border-2 border-line border-t-accent rounded-full animate-spin" />
    </div>
  )

  if (!settings) return null

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10 pb-8 border-b border-line">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
        >
          <h1 className="heading-display text-4xl md:text-5xl mb-3">Configuraciones</h1>
          <p className="text-ink-soft">Personaliza la información pública de tu inmobiliaria.</p>
        </motion.div>
        
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="btn-accent"
        >
          {saving ? <Loader2 size={18} strokeWidth={1.5} className="animate-spin" /> : <Save size={18} strokeWidth={1.5} />}
          <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
        {/* Tabs sidebar */}
        <div className="lg:w-56 flex lg:flex-col gap-1 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('general')}
            className={`relative shrink-0 lg:w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-300 ${activeTab === 'general' ? 'bg-muted text-ink font-medium' : 'text-ink-soft hover:text-ink hover:bg-muted'}`}
          >
            <Globe size={18} strokeWidth={1.5} className={activeTab === 'general' ? 'text-accent' : 'text-ink-faint'} /> General
          </button>
          <button 
            onClick={() => setActiveTab('contact')}
            className={`relative shrink-0 lg:w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-300 ${activeTab === 'contact' ? 'bg-muted text-ink font-medium' : 'text-ink-soft hover:text-ink hover:bg-muted'}`}
          >
            <Mail size={18} strokeWidth={1.5} className={activeTab === 'contact' ? 'text-accent' : 'text-ink-faint'} /> Contacto
          </button>
          <button 
            onClick={() => setActiveTab('social')}
            className={`relative shrink-0 lg:w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-300 ${activeTab === 'social' ? 'bg-muted text-ink font-medium' : 'text-ink-soft hover:text-ink hover:bg-muted'}`}
          >
            <Instagram size={18} strokeWidth={1.5} className={activeTab === 'social' ? 'text-accent' : 'text-ink-faint'} /> Redes Sociales
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 space-y-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {activeTab === 'general' && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT_EXPO }} className="card p-6 md:p-8 space-y-8">
                <h3 className="font-display text-2xl text-ink border-b border-line pb-4 flex items-center gap-3">
                  <MessageCircle size={20} strokeWidth={1.5} className="text-accent" /> WhatsApp
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2 text-left">
                    <label className="field-label">Número de WhatsApp (con código de país completo, sin el +)</label>
                    <input 
                      type="text"
                      className="field-input"
                      value={settings.whatsapp.number}
                      onChange={(e) => setSettings({...settings, whatsapp: {...settings.whatsapp, number: e.target.value.replace(/\D/g, '')}})}
                      placeholder="ej: 5491100000000"
                    />
                    <p className="text-xs text-ink-faint mt-2">Solo números. Ej: 5491122334455</p>
                  </div>
                </div>

                <h3 className="font-display text-2xl text-ink border-b border-line pb-4 flex items-center gap-3 pt-4">
                  <Globe size={20} strokeWidth={1.5} className="text-accent" /> Sobre Nosotros
                </h3>
                <div className="space-y-6">
                  <div className="text-left">
                    <label className="field-label">Resumen Footer</label>
                    <textarea 
                      rows={3}
                      className="field-input resize-none"
                      value={settings.about.summary}
                      onChange={(e) => setSettings({...settings, about: {...settings.about, summary: e.target.value}})}
                    />
                  </div>
                  <div className="text-left">
                    <label className="field-label">Matrícula / Título Profesional</label>
                    <input 
                      type="text"
                      className="field-input"
                      value={settings.about.professional_title}
                      onChange={(e) => setSettings({...settings, about: {...settings.about, professional_title: e.target.value}})}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'contact' && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT_EXPO }} className="card p-6 md:p-8 space-y-8">
                <h3 className="font-display text-2xl text-ink border-b border-line pb-4 flex items-center gap-3">
                  <Phone size={20} strokeWidth={1.5} className="text-accent" /> Datos de Contacto
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                  <div>
                    <label className="field-label flex items-center gap-2"><Mail size={13} strokeWidth={1.5} className="text-ink-faint" /> Email Público</label>
                    <input 
                      type="email"
                      className="field-input"
                      value={settings.contact.email}
                      onChange={(e) => setSettings({...settings, contact: {...settings.contact, email: e.target.value}})}
                    />
                  </div>
                  <div>
                    <label className="field-label flex items-center gap-2"><Phone size={13} strokeWidth={1.5} className="text-ink-faint" /> Teléfono Fijo</label>
                    <input 
                      type="text"
                      className="field-input"
                      value={settings.contact.phone}
                      onChange={(e) => setSettings({...settings, contact: {...settings.contact, phone: e.target.value}})}
                    />
                  </div>
                  <div>
                    <label className="field-label flex items-center gap-2"><MapPin size={13} strokeWidth={1.5} className="text-ink-faint" /> Dirección</label>
                    <input 
                      type="text"
                      className="field-input"
                      value={settings.contact.address}
                      onChange={(e) => setSettings({...settings, contact: {...settings.contact, address: e.target.value}})}
                    />
                  </div>
                  <div>
                    <label className="field-label flex items-center gap-2"><Globe size={13} strokeWidth={1.5} className="text-ink-faint" /> Localidad/Oficina</label>
                    <input 
                      type="text"
                      className="field-input"
                      value={settings.contact.office}
                      onChange={(e) => setSettings({...settings, contact: {...settings.contact, office: e.target.value}})}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label flex items-center gap-2"><Clock size={13} strokeWidth={1.5} className="text-ink-faint" /> Horarios de Atención</label>
                    <input 
                      type="text"
                      className="field-input"
                      value={settings.contact.schedule}
                      onChange={(e) => setSettings({...settings, contact: {...settings.contact, schedule: e.target.value}})}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'social' && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT_EXPO }} className="card p-6 md:p-8 space-y-8">
                <h3 className="font-display text-2xl text-ink border-b border-line pb-4">Redes Sociales</h3>
                <div className="space-y-6 text-left">
                  <div>
                    <label className="field-label flex items-center gap-2"><Instagram size={13} strokeWidth={1.5} className="text-ink-faint" /> Instagram URL</label>
                    <input 
                      type="url"
                      className="field-input"
                      value={settings.social.instagram}
                      onChange={(e) => setSettings({...settings, social: {...settings.social, instagram: e.target.value}})}
                      placeholder="https://instagram.com/tuperfil"
                    />
                  </div>
                  <div>
                    <label className="field-label flex items-center gap-2"><Facebook size={13} strokeWidth={1.5} className="text-ink-faint" /> Facebook URL</label>
                    <input 
                      type="url"
                      className="field-input"
                      value={settings.social.facebook}
                      onChange={(e) => setSettings({...settings, social: {...settings.social, facebook: e.target.value}})}
                      placeholder="https://facebook.com/tupagina"
                    />
                  </div>
                  <div>
                    <label className="field-label flex items-center gap-2"><Linkedin size={13} strokeWidth={1.5} className="text-ink-faint" /> LinkedIn URL</label>
                    <input 
                      type="url"
                      className="field-input"
                      value={settings.social.linkedin}
                      onChange={(e) => setSettings({...settings, social: {...settings.social, linkedin: e.target.value}})}
                      placeholder="https://linkedin.com/in/perfil"
                    />
                  </div>
                  <div>
                    <label className="field-label flex items-center gap-2"><Music size={13} strokeWidth={1.5} className="text-ink-faint" /> Tik Tok URL</label>
                    <input 
                      type="url"
                      className="field-input"
                      value={settings.social.tiktok}
                      onChange={(e) => setSettings({...settings, social: {...settings.social, tiktok: e.target.value}})}
                      placeholder="https://tiktok.com/@tuperfil"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </form>
        </div>
      </div>

      <SuccessModal 
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        title="Cambios guardados"
        message="Las configuraciones del sitio han sido actualizadas correctamente y ya están visibles en la web."
      />
    </div>
  )
}
